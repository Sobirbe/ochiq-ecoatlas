# Deploy allowlist — exact workflow change for the repository owner

Internal note, not deployed. The Muse GitHub App cannot create or
update workflow files (no Workflows permission), so the owner applies
this once in `.github/workflows/pages.yml`. Until then the live
workflow still copies all of `data/` and `docs/` (removed-scope files
are deleted from the repo, but internal IMRS notes would still deploy
by URL).

## Replace these two steps

Replace the whole `Stage public files (complete copy list)` step and
the whole `Verify staged copy is complete` step with exactly:

```yaml
      - name: Stage public files (allowlist)
        run: |
          set -euo pipefail
          test -f index.html || { echo "::error::index.html missing"; exit 1; }
          python3 scripts/stage_site.py _site
```

Nothing else in the workflow changes (`upload-pages-artifact` still
takes `_site`). `scripts/stage_site.py` is the single allowlist: root
pages/SEO files, `assets/`, public docs only (METHODS/GAPS/ROADMAP/
WATER/CLIMATE_HAZARDS/IMRS_PLATES_V07), registry series files only,
listed downloads, and `data/atlas/` under the UNEP non-commercial
carve-out (except pressure Tables 5/7, repo-only since 2026-12-26).
It fails if an excluded file (removed-scope series,
internal IMRS/ECOATLAS/OVERNIGHT/REPO_SETUP/SITE_SKELETON notes) would
stage, and prints the staged list.

## Verify after applying

After the next deploy, these must 404 and the site must still load:
`docs/IMRS_ATLAS_PAGES.md`, `data/series/sewage_share.json`,
`data/siat_drinking_water.json`; and these must 200: `robots.txt`,
`sitemap.xml`, `docs/METHODS.md`, `data/registry.json`.
