# BLS source files

bls.gov blocks downloads from cloud servers, so the BLS files the career list is built from are kept here. Replace them once a year when BLS releases new data (wages each spring, projections each fall). The GitHub Action picks them up automatically.

- `oesm25nat.zip` — OEWS national wages. https://www.bls.gov/oes/tables.htm → National → XLS
- `occupation.xlsx` — Employment Projections. https://www.bls.gov/emp/ind-occ-matrix/occupation.xlsx
- `oesm25st.zip` — **optional, for local pay.** OEWS wages by state, from the same page and the
  same May release: https://www.bls.gov/oes/tables.htm → State → XLS. With it, the build writes
  `wages/<state>.json` and a visitor who picks a state sees that state's pay instead of national
  pay. Without it there is no `wages/` folder, the app's fetch returns nothing, and everyone sees
  national pay — nothing breaks. The year has to match the national file.
