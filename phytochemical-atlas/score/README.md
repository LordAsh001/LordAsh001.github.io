# Crop evidence score, protocol 1.0

This package repeats the score in the **Grow** tab of the Nigeria Phytochemical Atlas
(https://shagbaor.com/phytochemical-atlas/#grow). It ranks 27 wild-harvested plants by what has been
**published** about selling them, growing them and the pressure on wild stands.
It does not measure real sales, yield, profit or the number of plants left.

## Files

| File | What it holds |
|---|---|
| `protocol.json` | The full rules: plant names, search words, cut-offs and groups |
| `counts.csv` | Title counts from 1 January 2027, Red List status and plant part used |
| `scores.csv` | Points, total, rank, rank range across the tests, and group |
| `score.py` | The script. Python 3 only, no extra packages |

In `counts.csv`, `_raw` is the number OpenAlex reports, and the plain column counts identical titles once.
`_clean` leaves out titles with words such as extract, feed or compost. `_epmc` is the count in Europe PMC.

## Repeat it

1. `python score.py` recomputes every score from the saved counts.
2. `python score.py --fetch` repeats the 81 OpenAlex searches. It writes `counts_new.csv`, `scores_new.csv` and `sample_new.csv`.
3. `python score.py --compare` lists the plants whose score changed.

OpenAlex gives each network a small free daily allowance, and one full run uses most of it. If it stops,
try again the next day or set your own free key as `OPENALEX_API_KEY`.

## Rules in short

- **Market and growing evidence:** 0 titles = 0 points, 1 to 2 = 1, 3 to 9 = 2, 10 or more = 3.
- **Wild pressure:** 1 point each for Near Threatened or worse on the Red List, root or bark used, and at least one pressure title.
- **Groups:** 7 to 9, 4 to 6, and 0 to 3.

The rules were written down before the counts were seen. They have not been changed since.

## For an independent replication

- Run step 2 yourself and do not look at `scores.csv` first.
- Mark each title in `sample_new.csv` as on-topic (yes) or off-topic (no). One reader found 10 of 60 off-topic in the first sample.
- Check the Red List status and plant parts in `counts.csv` against your own sources.
- Send the result to amool@unbc.ca, even if it differs.

## Known limits

- Papers that use only a common name, such as shea butter, are missed.
- The count is worldwide. Work in India or Sudan counts as much as work in Nigeria.
- Europe PMC agreed well on growing (0.75), partly on pressure (0.59) and poorly on market (0.25).
- Counts can rise when databases add older papers.

## Licence and citation

Code: MIT. Rules and data: CC BY 4.0.
Amool, S. H. (2027). Nigeria Phytochemical Atlas: an interactive map and open dataset of herbs, spices and medicinal plants, with a repeatable crop evidence score (Version 1.0) [Software and dataset]. Zenodo. https://doi.org/10.5281/zenodo.25887555
