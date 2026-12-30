# Baseline test results (commit 54106f1, before any change)

| Check | Result |
|---|---|
| scripts/check_site.py | exit 0, ALL OK |
| scripts/check_sources.py | exit 0, "publisher unknown" warnings, no data written |
| test_formatting.js, test_unep.js, test_v11.js | pass |
| test_v130.js, test_v140.js, test_v150.js | pass |

Data inventory: data_baseline.json. Compare with
`python3 scripts/data_baseline.py check`.
