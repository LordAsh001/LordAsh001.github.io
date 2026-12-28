/**
 * RESERVOIR WATCH: five-reservoir pilot
 * Nigeria Water Resources Atlas (https://shagbaor.com/water-atlas/)
 *
 * What it does
 *   Measures the water area of Kainji, Shiroro, Tiga, Goronyo and Dadin Kowa
 *   reservoirs twice a year from Landsat, then ranks them by rate of change.
 *
 * How to run (Google Earth Engine Code Editor, https://code.earthengine.google.com)
 *   1. Paste this script and press Run.
 *   2. Check on the map that each red outline holds the whole reservoir,
 *      and no other lake or dam.
 *   3. Look at the preview chart. It uses coarse pixels, so treat it as a sketch.
 *   4. Open the Tasks tab and run both exports. Use the exported tables as results.
 *
 * Equations
 *   NDWI  = (Green - NIR)   / (Green + NIR)      McFeeters (1996)
 *   MNDWI = (Green - SWIR1) / (Green + SWIR1)    Xu (2006)
 *     Green = surface reflectance in the green band
 *     NIR   = surface reflectance in the near-infrared band
 *     SWIR1 = surface reflectance in the first shortwave-infrared band
 *   MNDWI gives the main result (water_km2). NDWI is kept as a check, because
 *   the first run showed that NDWI misses most of the water at Goronyo.
 *   A pixel counts as water when the index is above its threshold (section 1).
 *
 * Credits
 *   Landsat band set-up and quality masking adapted from Oad, V. K.,
 *   Google Earth Engine for Hydrological Applications (MIT License),
 *   https://github.com/vipinoad/Google-Earth-Engine-Hydrology
 *   Copyright (c) 2026 Vipin Kumar Oad. Keep this notice, and the full MIT
 *   text from that repository, with any copy you publish.
 *   Reservoir extent and cross-check: JRC Global Surface Water v1.4,
 *   Pekel et al. (2016), https://doi.org/10.1038/nature20584
 *   Source: EC JRC/Google. Landsat images: U.S. Geological Survey.
 *   McFeeters (1996), https://doi.org/10.1080/01431169608948714
 *   Xu (2006), https://doi.org/10.1080/01431160600589179
 */

// ------------------------------------------------------------------
// 1. SETTINGS
// ------------------------------------------------------------------
var START_YEAR = 2000;
var END_YEAR = 2025;          // last year with both seasons complete

// Two clear-sky windows. The rainy months are too cloudy for Landsat.
var SEASONS = [
  {id: 'late_dry',   startMonth: 3,  endMonth: 5},    // March to May
  {id: 'post_rains', startMonth: 10, endMonth: 12}    // October to December
];

var MNDWI_THRESHOLD = 0;      // main index; try -0.05 to 0.1 and compare
var NDWI_THRESHOLD = 0;       // check only
var MIN_VALID_PCT = 95;       // seasons with less clear coverage are flagged
var MIN_YEARS_FOR_TREND = 10;

var PREVIEW_RESERVOIR = 'Tiga';
var PREVIEW_SCALE = 150;      // metres; coarse, so the chart loads
var EXPORT_SCALE = 30;        // metres; native Landsat pixel
var EXPORT_FOLDER = 'Reservoir_Watch';

// ------------------------------------------------------------------
// 2. RESERVOIRS
// Outlines were drawn around the JRC water extent. Each stops at the dam.
// atlasKm2 is the fixed area now shown in the atlas (Global Dam Watch).
// ------------------------------------------------------------------
var reservoirs = ee.FeatureCollection([
  ee.Feature(ee.Geometry.Polygon([[
    [4.42, 9.855], [4.75, 9.855], [4.75, 10.65], [4.42, 10.65]
  ]], null, false), {name: 'Kainji', atlasKm2: 1030.7}),
  ee.Feature(ee.Geometry.Polygon([[
    [6.80, 9.77], [7.10, 9.77], [7.10, 10.17], [6.835, 10.17],
    [6.835, 9.955], [6.80, 9.955]
  ]], null, false), {name: 'Shiroro', atlasKm2: 270.0}),
  // The slanted edge keeps Bagauda reservoir (to the north-east) out.
  ee.Feature(ee.Geometry.Polygon([[
    [8.30, 11.30], [8.62, 11.30], [8.62, 11.42], [8.445, 11.475],
    [8.30, 11.475]
  ]], null, false), {name: 'Tiga', atlasKm2: 107.8}),
  ee.Feature(ee.Geometry.Polygon([[
    [5.875, 13.465], [6.06, 13.465], [6.06, 13.62], [5.875, 13.62]
  ]], null, false), {name: 'Goronyo', atlasKm2: 107.1}),
  ee.Feature(ee.Geometry.Polygon([[
    [11.39, 10.324], [11.62, 10.324], [11.62, 10.84], [11.39, 10.84]
  ]], null, false), {name: 'Dadin Kowa', atlasKm2: 150.0})
]);

// Search zone: every pixel that JRC mapped as water in 1984-2021, plus a
// 60 m margin. This keeps wet fields and hill shadows out of the count.
var searchZone = ee.Image('JRC/GSW1_4/GlobalSurfaceWater')
  .select('max_extent').unmask(0)
  .focalMax(60, 'circle', 'meters')
  .gt(0);

// ------------------------------------------------------------------
// 3. LANDSAT 5, 7, 8 AND 9
// ------------------------------------------------------------------
function prepare(bands) {
  return function(image) {
    // Bits 0-4 of QA_PIXEL: fill, dilated cloud, cirrus, cloud, cloud shadow.
    var clear = image.select('QA_PIXEL').bitwiseAnd(31).eq(0)
      .and(image.select('QA_RADSAT').eq(0));

    // Water often has slightly negative reflectance after correction.
    // normalizedDifference() would drop those pixels, so set a small floor.
    var sr = image.select(bands, ['green', 'nir', 'swir1'])
      .multiply(0.0000275).add(-0.2)
      .max(0.0001);

    return sr.normalizedDifference(['green', 'nir']).rename('ndwi')
      .addBands(sr.normalizedDifference(['green', 'swir1']).rename('mndwi'))
      .updateMask(clear)
      .toFloat()
      .set('system:time_start', image.get('system:time_start'));
  };
}

var OLD_BANDS = ['SR_B2', 'SR_B4', 'SR_B5'];   // Landsat 5 and 7
var NEW_BANDS = ['SR_B3', 'SR_B5', 'SR_B6'];   // Landsat 8 and 9

function landsat(geometry) {
  function load(id, bands, end) {
    return ee.ImageCollection(id)
      .filterBounds(geometry)
      .filterDate(START_YEAR + '-01-01', end)
      .map(prepare(bands));
  }
  var end = (END_YEAR + 1) + '-01-01';
  return load('LANDSAT/LT05/C02/T1_L2', OLD_BANDS, end)
    // Landsat 7 left its normal orbit in 2022, so stop before then.
    .merge(load('LANDSAT/LE07/C02/T1_L2', OLD_BANDS, '2022-01-01'))
    .merge(load('LANDSAT/LC08/C02/T1_L2', NEW_BANDS, end))
    .merge(load('LANDSAT/LC09/C02/T1_L2', NEW_BANDS, end));
}

// Empty stand-ins, so a season with no images does not stop the script.
var EMPTY_INDEX = ee.Image.constant([0, 0]).rename(['ndwi', 'mndwi'])
  .toFloat().updateMask(0);
var EMPTY_JRC = ee.Image.constant(0).rename('water').toFloat().updateMask(0);

function seasonComposite(images, year, season) {
  var inSeason = images
    .filter(ee.Filter.calendarRange(year, year, 'year'))
    .filter(ee.Filter.calendarRange(
      season.startMonth, season.endMonth, 'month'));
  return {
    count: inSeason.size(),
    image: inSeason.merge(ee.ImageCollection([EMPTY_INDEX])).median()
  };
}

// JRC monthly maps: 0 = no data, 1 = not water, 2 = water (to Dec 2021).
function jrcShare(year, season) {
  var months = ee.ImageCollection('JRC/GSW1_4/MonthlyHistory')
    .filter(ee.Filter.eq('year', year))
    .filter(ee.Filter.gte('month', season.startMonth))
    .filter(ee.Filter.lte('month', season.endMonth))
    .map(function(image) {
      var w = image.select('water');
      return w.eq(2).updateMask(w.gt(0)).rename('water').toFloat();
    });
  return months.merge(ee.ImageCollection([EMPTY_JRC])).mean();
}

// ------------------------------------------------------------------
// 4. WATER AREA FOR EACH RESERVOIR, YEAR AND SEASON
// ------------------------------------------------------------------
function areaSeries(reservoir, scale) {
  reservoir = ee.Feature(reservoir);
  var geometry = reservoir.geometry();
  var images = landsat(geometry);
  var km2 = ee.Image.pixelArea().divide(1e6).updateMask(searchZone);
  var years = ee.List.sequence(START_YEAR, END_YEAR);

  var parts = SEASONS.map(function(season) {
    return ee.FeatureCollection(years.map(function(y) {
      var year = ee.Number(y).toInt();
      var composite = seasonComposite(images, year, season);
      var index = composite.image;
      var jrc = jrcShare(year, season);

      var layers = ee.Image.cat([
        ee.Image(1).rename('zone'),
        index.select('ndwi').mask().rename('valid'),
        index.select('ndwi').gt(NDWI_THRESHOLD).unmask(0).rename('ndwi'),
        index.select('mndwi').gt(MNDWI_THRESHOLD).unmask(0).rename('mndwi'),
        jrc.mask().rename('jrcValid'),
        jrc.gte(0.5).unmask(0).rename('jrc')
      ]).multiply(km2);

      var a = layers.reduceRegion({
        reducer: ee.Reducer.sum(),
        geometry: geometry,
        crs: 'EPSG:4326',
        scale: scale,
        maxPixels: 1e10,
        tileScale: 4
      });
      var zone = ee.Number(a.get('zone'));
      var validPct = ee.Number(a.get('valid')).divide(zone).multiply(100);
      var jrcPct = ee.Number(a.get('jrcValid')).divide(zone).multiply(100);

      return ee.Feature(null, {
        reservoir: reservoir.get('name'),
        year: year,
        season: season.id,
        water_km2: a.get('mndwi'),          // main result (MNDWI)
        ndwi_km2: a.get('ndwi'),            // second index, as a check
        // Independent check, to 2021. Blank when JRC has too little data.
        jrc_km2: ee.Algorithms.If(
          jrcPct.gte(MIN_VALID_PCT), a.get('jrc'), null),
        valid_pct: validPct,                // clear share of the search zone
        jrc_valid_pct: jrcPct,
        usable: validPct.gte(MIN_VALID_PCT),        // 1 = yes, 0 = no
        jrc_usable: jrcPct.gte(MIN_VALID_PCT),
        landsat_images: composite.count,
        search_zone_km2: zone,
        atlas_km2: reservoir.get('atlasKm2')
      });
    }));
  });
  return ee.FeatureCollection(parts).flatten();
}

// ------------------------------------------------------------------
// 5. RATE OF CHANGE (Theil-Sen slope, which resists odd years)
// Only usable seasons count. A negative value means a shrinking reservoir.
// ------------------------------------------------------------------
function trends(reservoir, scale) {
  reservoir = ee.Feature(reservoir);
  var usable = areaSeries(reservoir, scale).filter(ee.Filter.eq('usable', 1));

  return ee.FeatureCollection(SEASONS.map(function(season) {
    var s = usable.filter(ee.Filter.eq('season', season.id));
    var n = s.size();
    var median = ee.Number(s.aggregate_array('water_km2')
      .reduce(ee.Reducer.median()));
    var base = ee.Feature(null, {
      reservoir: reservoir.get('name'),
      season: season.id,
      usable_years: n
    });
    return ee.Feature(ee.Algorithms.If(
      n.gte(MIN_YEARS_FOR_TREND),
      (function() {
        var slope = ee.Number(s.reduceColumns({
          reducer: ee.Reducer.sensSlope(),
          selectors: ['year', 'water_km2']
        }).get('slope'));
        var tau = s.reduceColumns({
          reducer: ee.Reducer.kendallsCorrelation(2),
          selectors: ['year', 'water_km2']
        }).get('tau');
        return base.set({
          median_km2: median,
          km2_per_year: slope,
          pct_per_decade: slope.multiply(10).divide(median).multiply(100),
          kendall_tau: tau              // -1 steady fall, +1 steady rise
        });
      })(),
      base
    ));
  }));
}

// ------------------------------------------------------------------
// 6. MAP CHECK AND PREVIEW CHART
// ------------------------------------------------------------------
var preview = ee.Feature(
  reservoirs.filter(ee.Filter.eq('name', PREVIEW_RESERVOIR)).first());
var previewImages = landsat(preview.geometry());

function waterLayer(year, season) {
  var index = seasonComposite(previewImages, year, season).image.select('mndwi');
  return index.gt(MNDWI_THRESHOLD).selfMask()
    .updateMask(searchZone).clip(preview.geometry());
}

Map.setOptions('SATELLITE');
Map.centerObject(preview, 11);
Map.addLayer(searchZone.selfMask().clip(reservoirs),
  {palette: ['ffd166']}, 'Search zone (JRC maximum extent + 60 m)', false);
SEASONS.forEach(function(season) {
  Map.addLayer(waterLayer(END_YEAR, season), {palette: ['2f7ed8']},
    PREVIEW_RESERVOIR + ' water, ' + season.id + ' ' + END_YEAR,
    season.id === 'post_rains');
});
Map.addLayer(reservoirs.style({color: 'ff3b30', fillColor: '00000000'}),
  {}, 'Reservoir outlines');

print('Reservoirs', reservoirs);
print(ui.Chart.feature.groups({
  features: areaSeries(preview, PREVIEW_SCALE)
    .filter(ee.Filter.eq('usable', 1)),
  xProperty: 'year',
  yProperty: 'water_km2',
  seriesProperty: 'season'
}).setChartType('LineChart').setOptions({
  title: PREVIEW_RESERVOIR + ' water area (preview, '
    + PREVIEW_SCALE + ' m pixels)',
  hAxis: {title: 'Year', format: '####'},
  vAxis: {title: 'Water area (km²)', viewWindow: {min: 0}},
  lineWidth: 1,
  pointSize: 4
}));

// ------------------------------------------------------------------
// 7. EXPORTS (start them in the Tasks tab)
// ------------------------------------------------------------------
Export.table.toDrive({
  collection: ee.FeatureCollection(reservoirs.map(function(r) {
    return areaSeries(r, EXPORT_SCALE);
  })).flatten(),
  description: 'reservoir_water_area',
  folder: EXPORT_FOLDER,
  fileNamePrefix: 'reservoir_water_area',
  fileFormat: 'CSV',
  selectors: ['reservoir', 'year', 'season', 'water_km2', 'ndwi_km2',
    'jrc_km2', 'valid_pct', 'usable', 'jrc_valid_pct', 'jrc_usable',
    'landsat_images', 'search_zone_km2', 'atlas_km2']
});

Export.table.toDrive({
  collection: ee.FeatureCollection(reservoirs.map(function(r) {
    return trends(r, EXPORT_SCALE);
  })).flatten()
    // A reservoir with too few usable seasons is left out of this table.
    .filter(ee.Filter.notNull(['pct_per_decade']))
    .sort('pct_per_decade'),               // fastest shrinking first
  description: 'reservoir_trends',
  folder: EXPORT_FOLDER,
  fileNamePrefix: 'reservoir_trends',
  fileFormat: 'CSV',
  selectors: ['reservoir', 'season', 'usable_years', 'median_km2',
    'km2_per_year', 'pct_per_decade', 'kendall_tau']
});
