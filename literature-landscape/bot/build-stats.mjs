// Nigeria Literature Landscape — growth statistics bot
// For every field, counts the works on Wikidata credited to the state-traced people in
// data/directory/<field>.json, by year of release (P577, else inception P571).
// Writes data/stats.json:
//   works[year]   distinct works released that year
//   active[year]  distinct people with at least one work that year
//   debuts[year]  people whose first recorded work falls in that year
// Runs weekly after build-directory.mjs. Node 20+, no dependencies.

import fs from "node:fs/promises";

const ROOT = new URL("../", import.meta.url);
const DIR = new URL("data/directory/", ROOT);
const UA = "NigeriaLiteratureLandscapeBot/1.0 (https://shagbaor.com/literature-landscape/; amool@unbc.ca)";
const NOW = new Date().getUTCFullYear();

// the credit that counts as a work in each field
const ROLES = {
  literature: ["P50"],                                   // author
  poetry: ["P50"],
  drama: ["P50", "P57"],                                 // playwright, director
  music: ["P175", "P86", "P676"],                        // performer, composer, lyricist
  film: ["P161", "P57", "P58", "P162", "P344", "P1040"], // cast, director, writer, producer, cinematographer, editor
  photography: ["P170", "P344", "P57"],                  // creator, cinematographer, director
  comedy: ["P161", "P175", "P50", "P57"],
  journalism: ["P50"],
  digital: ["P170", "P161", "P175", "P57"]
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const qidOf = uri => uri.split("/").pop();

async function sparql(query, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch("https://query.wikidata.org/sparql", {
        method: "POST",
        headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" },
        body: "format=json&query=" + encodeURIComponent(query)
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return (await r.json()).results.bindings;
    } catch (e) {
      if (i === tries - 1) throw e;
      await sleep(5000 * (i + 1));
    }
  }
}

const data = JSON.parse(await fs.readFile(new URL("data/landscape.json", ROOT), "utf8"));
const fields = {};

for (const s of data.sectors) {
  let people = [];
  try { people = JSON.parse(await fs.readFile(new URL(s.id + ".json", DIR), "utf8")); } catch { continue; }
  const roles = ROLES[s.id] || ["P50"];
  const path = roles.map(p => "wdt:" + p).join("|");
  const workYear = new Map();   // work -> year
  const credits = [];           // [person, work]
  const qids = people.map(p => p.qid);
  for (let i = 0; i < qids.length; i += 200) {
    const chunk = qids.slice(i, i + 200);
    const rows = await sparql(`SELECT ?p ?w (MIN(YEAR(?d)) AS ?y) WHERE {
      VALUES ?p { ${chunk.map(q => "wd:" + q).join(" ")} }
      ?w ${path} ?p.
      { ?w wdt:P577 ?d } UNION { ?w wdt:P571 ?d }
      FILTER NOT EXISTS { ?w wdt:P31 wd:Q5 }
    } GROUP BY ?p ?w`);
    for (const r of rows) {
      const y = +r.y.value;
      if (!(y >= 1900 && y <= NOW)) continue;
      const w = qidOf(r.w.value);
      workYear.set(w, Math.min(workYear.get(w) || 9999, y));
      credits.push([qidOf(r.p.value), w]);
    }
    await sleep(1200);
  }
  const works = {}, active = {}, debuts = {};
  for (const y of workYear.values()) works[y] = (works[y] || 0) + 1;
  const act = new Map(), first = new Map();
  for (const [p, w] of credits) {
    const y = workYear.get(w);
    const k = p + "|" + y;
    if (!act.has(k)) { act.set(k, 1); active[y] = (active[y] || 0) + 1; }
    first.set(p, Math.min(first.get(p) || 9999, y));
  }
  for (const y of first.values()) debuts[y] = (debuts[y] || 0) + 1;
  fields[s.id] = { people: people.length, withWorks: first.size, totalWorks: workYear.size, roles, works, active, debuts };
  console.log(s.id, people.length, "people ·", first.size, "with dated works ·", workYear.size, "works");
  await sleep(2000);
}

await fs.writeFile(new URL("data/stats.json", ROOT), JSON.stringify({
  updated: new Date().toISOString(),
  source: "Wikidata, works credited to the people in each field's state-traced directory",
  fields
}));
