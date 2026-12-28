// RESERVOIR WATCH, NATIONAL METHOD (reservoirs of 1 km2 or more)
// Outlines: Global Dam Watch v1.0 (Lehner et al., 2024, CC BY 4.0).
// Landsat set-up adapted from V. K. Oad (MIT License, Copyright (c) 2026 Vipin Kumar Oad).
// The first five reservoirs (Kainji, Shiroro, Dadin Kowa, Tiga, Goronyo) come from reservoir_watch.js.
// test10 was the first test run. It includes Tiga (371) as a control and Awon (6611, below 1 km2, not published).
var BATCHES = {
  test10: [371, 1960, 7412, 1947, 1948, 5187, 5188, 5201, 5225, 6611],
  full2: [379],
  full3: [1951, 1943, 1966, 1973, 1965, 1945, 1937, 7670, 1949, 1968],
  full4: [10550, 10425, 5220, 5199, 5206, 5219, 5156, 5180, 5215, 5170, 5162],
  full5: [5168, 10588, 5208, 10435, 5223, 5209, 10546, 5164, 25716, 5177, 10516],
  full6: [5163, 10509, 5169, 10452, 40410, 5218, 5166, 5196, 5216, 10515, 23226]
};
var IDS = Object.keys(BATCHES).reduce(function(a, k) { return a.concat(BATCHES[k]); }, []);
var Y0 = 2000, Y1 = 2025;
var SEASONS = {late_dry: [3, 5], post_rains: [10, 12]};
var GDW = ee.FeatureCollection('projects/sat-io/open-datasets/GDW/GDW_RESERVOIRS_V1_0');
var R = GDW.filter(ee.Filter.inList('GDW_ID', IDS));
var EXTENT = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('max_extent').unmask(0).gt(0);

// Search distance grows with reservoir size: 15% of the square root of its area,
// at least 300 m and at most 2000 m. It allows for years fuller than the outline.
function reach(f) { return ee.Number(f.get('AREA_POLY')).sqrt().multiply(150).max(300).min(2000); }

// Search zone: the outline, plus JRC water that connects to it within reach.
// Other reservoirs are cut out. A 30 m margin is added.
function zoneImage(f) {
  var near = GDW.filterBounds(f.geometry().buffer(3000)).filter(ee.Filter.neq('GDW_ID', f.get('GDW_ID')));
  var self = ee.Image(0).byte().paint(ee.FeatureCollection([f]), 1).gt(0);
  var other = ee.Image(0).byte().paint(near.map(function(o) { return o.buffer(90); }), 1).gt(0);
  var box = ee.Image(0).byte().paint(ee.FeatureCollection([f.buffer(reach(f))]), 1).gt(0);
  var water = EXTENT.or(self).and(box).and(other.not().or(self));
  var joined = ee.Image(1).updateMask(water).cumulativeCost(self.selfMask(), 4000).mask();
  return joined.unmask(0).focalMax(1).gt(0).and(other.not().or(self));
}

function prep(b) {
  return function(i) {
    var ok = i.select('QA_PIXEL').bitwiseAnd(31).eq(0).and(i.select('QA_RADSAT').eq(0));
    var s = i.select(b, ['g', 'n', 's']).multiply(0.0000275).add(-0.2).max(0.0001);
    return s.normalizedDifference(['g', 's']).rename('m').addBands(s.normalizedDifference(['g', 'n']).rename('n'))
      .updateMask(ok).toFloat().set('system:time_start', i.get('system:time_start'));
  };
}
function landsat(g) {
  var O = ['SR_B2', 'SR_B4', 'SR_B5'], N = ['SR_B3', 'SR_B5', 'SR_B6'], end = (Y1 + 1) + '-01-01';
  function c(id, b, e) { return ee.ImageCollection(id).filterBounds(g).filterDate(Y0 + '-01-01', e).map(prep(b)); }
  return c('LANDSAT/LT05/C02/T1_L2', O, end).merge(c('LANDSAT/LE07/C02/T1_L2', O, '2022-01-01'))
    .merge(c('LANDSAT/LC08/C02/T1_L2', N, end)).merge(c('LANDSAT/LC09/C02/T1_L2', N, end));
}
var E2 = ee.Image.constant([0, 0]).rename(['m', 'n']).toFloat().updateMask(0);
var E1 = ee.Image.constant(0).rename('water').toFloat().updateMask(0);

// One text value per year: year,area,ndwi,jrc,clear%,jrc clear%,images
function series(f, months, zone) {
  var g = f.buffer(reach(f).add(60)).geometry(), L = landsat(g);
  var km2 = ee.Image.pixelArea().divide(1e6).updateMask(zone);
  return ee.List.sequence(Y0, Y1).map(function(y) {
    y = ee.Number(y).toInt();
    var q = L.filter(ee.Filter.calendarRange(y, y, 'year')).filter(ee.Filter.calendarRange(months[0], months[1], 'month'));
    var i = q.merge(ee.ImageCollection([E2])).median();
    var j = ee.ImageCollection('JRC/GSW1_4/MonthlyHistory').filter(ee.Filter.eq('year', y))
      .filter(ee.Filter.gte('month', months[0])).filter(ee.Filter.lte('month', months[1]))
      .map(function(w) { w = w.select('water'); return w.eq(2).updateMask(w.gt(0)).rename('water').toFloat(); })
      .merge(ee.ImageCollection([E1])).mean();
    var a = ee.Image.cat([ee.Image(1).rename('z'), i.select('m').gt(0).unmask(0).rename('m'), i.select('n').gt(0).unmask(0).rename('n'),
      j.gte(0.5).unmask(0).rename('j'), i.select('m').mask().rename('v'), j.mask().rename('k')]).multiply(km2)
      .reduceRegion({reducer: ee.Reducer.sum(), geometry: g, crs: 'EPSG:4326', scale: 30, maxPixels: 1e10, tileScale: 4});
    var z = ee.Number(a.get('z'));
    function t(k) { return ee.Number(a.get(k)).format('%.3f'); }
    function p(k) { return ee.Number(a.get(k)).divide(z).multiply(100).format('%.1f'); }
    return ee.List([y.format('%d'), t('m'), t('n'), t('j'), p('v'), p('k'), q.size().format('%d')]).join(' ');
  }).join('|');
}
function zoneArea(f, s) {
  return ee.Number(ee.Image.pixelArea().divide(1e6).updateMask(zoneImage(f)).rename('a').reduceRegion({reducer: ee.Reducer.sum(),
    geometry: f.buffer(reach(f).add(60)).geometry(), crs: 'EPSG:4326', scale: s, maxPixels: 1e10}).get('a'));
}
Object.keys(BATCHES).forEach(function(run) {
  var B = R.filter(ee.Filter.inList('GDW_ID', BATCHES[run]));
  var out = ee.FeatureCollection(Object.keys(SEASONS).map(function(s) {
    return B.map(function(f) {
      return ee.Feature(null, {gdw: f.get('GDW_ID'), name: f.get('DAM_NAME'), year_dam: f.get('YEAR_DAM'), season: s,
        outline_km2: f.get('AREA_POLY'), zone_km2: zoneArea(f, 30), series: series(f, SEASONS[s], zoneImage(f))});
    });
  })).flatten();
  Export.table.toDrive({collection: out, description: 'reservoirs_' + run, folder: 'Reservoir_Watch', fileNamePrefix: 'reservoirs_' + run,
    fileFormat: 'CSV', selectors: ['gdw', 'name', 'year_dam', 'season', 'outline_km2', 'zone_km2', 'series']});
});
