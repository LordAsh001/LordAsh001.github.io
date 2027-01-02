# Nigeria Phytochemical Atlas: data guide

| File | Rows | What it holds |
|---|---|---|
| `plants.csv`, `plants.json` | 65 | One row per plant: names, uses with sources, compound, evidence, safety notes, origin, supply, regional estimate, paper counts and crop evidence score |
| `local_names.csv` | 308 | Local names by language, with the source of each |
| `records_by_state.csv` | 971 | Mapped records of each plant in each state, from GBIF |
| `references.csv` | 256 | Sources cited, and how each was read |

## Before you use the data

- This is not medical advice. Many safety notes come from animal tests. A missing warning does not mean a plant is safe.
- Regional prevalence is a model estimate from plant records, not a field count. Do not use it to set harvest limits.
- Few records in a state often means few surveys.
- "Atlas estimate, no source yet" marks a source of supply that no published source confirms.

## Licence and credit

Compiled data: CC BY 4.0. Please credit: Amool, S. H. (2027). Nigeria Phytochemical Atlas: an interactive map and open dataset of herbs, spices and medicinal plants, with a repeatable crop evidence score (Version 1.0) [Software and dataset]. Zenodo. https://doi.org/10.5281/zenodo.25887555
Please also credit the original sources, including the Nigerian Medicinal Plants and Phytochemicals Database (NMPP-DB, https://nmppdb.com.ng/) and GBIF (https://www.gbif.org/).
Photos are not in this package. Each keeps the licence shown in the atlas.
