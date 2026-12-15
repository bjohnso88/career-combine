# BLS source files

bls.gov blocks downloads from cloud servers, so the BLS files the career list is built from are kept here. Replace them once a year when BLS releases new data (wages each spring, projections each fall). The GitHub Action picks them up automatically.

- `oesm25nat.zip` — OEWS national wages. https://www.bls.gov/oes/tables.htm → National → XLS
- `occupation.xlsx` — Employment Projections. https://www.bls.gov/emp/ind-occ-matrix/occupation.xlsx

There is **no state file here, and nothing would read one.** An `oesm25st.zip` used to be
optional here, for per-state pay. That feature is gone: the app side in `48e703e` and the
build's state reader and `wages/` writer in `45192b8`. Dropping a state zip in does nothing
now — reviving local pay means restoring both halves first (see the README's "Local pay
(removed)").
