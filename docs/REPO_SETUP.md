# Repository setup — Ochiq EcoAtlas

Exact manual steps to take this folder live. They are manual because the
Muse GitHub App cannot create repositories, change app installations, or
create/update workflow files (it does not request the Workflows
permission). Everything else — registry, docs, site, data — can be pushed
through the app once the repository exists and the app is added to it.

Target: **github.com/Sobirbe/ochiq-ecoatlas**, public, GitHub Pages via
GitHub Actions, live at **https://sobirbe.github.io/ochiq-ecoatlas/**.

## 1. Create the repository

1. Go to https://github.com/new (signed in as Sobirbe).
2. Repository name: `ochiq-ecoatlas`
3. Description (optional):
   `Ochiq EcoAtlas — environment and climate of Uzbekistan's districts and regions`
4. Visibility: **Public**.
5. Do **not** initialise with a README, .gitignore or licence — this
   folder already contains `README.md`, `LICENSE` and `LICENSE-DATA.md`,
   and an initial commit from GitHub would only create a merge conflict.
6. Click **Create repository**.

## 2. Add the Muse GitHub App to the repository

1. Go to https://github.com/settings/installations and open the Muse
   GitHub App's **Configure** page.
   (Direct route: GitHub → Settings → Applications → Installed GitHub
   Apps → Muse → Configure.)
2. Under **Repository access**, keep "Only select repositories" and add
   **Sobirbe/ochiq-ecoatlas** to the selected list (alongside the existing
   repositories — do not remove them).
3. Click **Save**.
4. Note: this does not grant workflow-file access. The app still cannot
   create or update anything under `.github/workflows/` — that is why
   step 4 below is a manual upload, and why any future workflow change
   must also be committed manually.

## 3. Push the initial content (without the workflow)

Push/commit everything in this folder **except** `.github/workflows/`
(which the app cannot write) and except build-time scratch (`work/`,
virtual environments, caches — never commit those). That includes at
minimum:

- `README.md`, `LICENSE`, `LICENSE-DATA.md`, `CITATION.cff`,
  `version.json`
- `index.html` and any other root site assets (`*.html`, `*.js`, `*.css`,
  `*.svg`, `robots.txt`, `sitemap.xml` when present)
- `data/` (including `data/indicator_registry.json`)
- `docs/` (`METHODS.md`, `GAPS.md`, `ROADMAP.md`, this file)
- `scripts/` build scripts, if they are to live in the repo

Default branch: `main`.

## 4. Upload the Pages workflow manually

1. In the repository, go to **Add file → Create new file**.
2. Name it exactly: `.github/workflows/pages.yml`
   (typing the slashes creates the folders).
3. Paste the full contents of the local
   `.github/workflows/pages.yml` prepared in this folder. It stages the
   complete public copy list — root site assets, all of `data/`, all of
   `docs/`, optional `flags/`/`assets/`/`images/` — and then verifies
   that every staged source file is present, failing the run if anything
   is missing. `scripts/` and `work/` are never staged.
4. Commit directly to `main` with a message such as
   `Add GitHub Pages deploy workflow`.
5. Alternative if pasting is awkward: **Add file → Upload files**, and
   upload the local `pages.yml` into `.github/workflows/` — same result,
   same path requirement.

Do this only once `index.html` is on `main` (step 3): the workflow fails
loudly if `index.html` is missing, by design, rather than deploying an
empty site.

## 5. Enable GitHub Pages (GitHub Actions source)

1. Repository → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**
   (not "Deploy from a branch").
3. No custom domain. The site address will be
   https://sobirbe.github.io/ochiq-ecoatlas/ .

## 6. First deploy and verification

1. Repository → **Actions** tab → **Deploy Ochiq EcoAtlas** workflow.
   The push from step 4 should already have triggered a run; if not,
   use **Run workflow** (`workflow_dispatch` is enabled).
2. Wait for the run to succeed — a merged commit is not live until the
   deploy run succeeds.
3. Open https://sobirbe.github.io/ochiq-ecoatlas/ and check:
   - the landing page loads in all five languages;
   - `https://sobirbe.github.io/ochiq-ecoatlas/version.json` returns
     version `0.1.0`;
   - `https://sobirbe.github.io/ochiq-ecoatlas/data/indicator_registry.json`
     loads (16 carry-over + 8 published Phase 1 water + candidates/gaps; canonical catalogue);
   - no data file 404s in the browser console. If one does, the file is
     missing from the repository or from the workflow copy list — fix the
     copy list in `.github/workflows/pages.yml` (manual commit, step 4)
     rather than working around it in the site code.
4. Only after this verification is the site "live" for reporting
   purposes. Version 0.1.0 is a quiet pre-release: no announcement until
   explicitly approved (see `docs/ROADMAP.md`, Phase 8).

## Standing rules after setup

- Workflow files (`.github/workflows/*`) are always committed manually;
  batch such changes to minimise manual steps.
- Data changes never merge without explicit approval.
- Every merge is followed by checking the Actions deploy run and the live
  page before reporting the change done.
- The site carries no personal author credit; citation author is
  "Ochiq EcoAtlas project" (`CITATION.cff`).
