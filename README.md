# fuiji.github.io

Personal site: hero, About, a Lab post archive and the anatomy of my projects.
Astro 7 + GitHub Pages. No tracking, no third-party requests, all fonts local (`@fontsource`).
JavaScript is limited to the theme toggle, building the mailto link out of two parts, and switching between projects.

## Run

```sh
npm ci
npm run dev        # local dev; Lab drafts show here only
npm run verify     # astro check + unit tests + build + tests against the built site
```

`npm run verify` is what CI runs on every pull request.

## Add a Lab post

1. Copy `src/content/lab/_template.md` to `src/content/lab/<slug>.md` (the file name is the URL `/lab/<slug>/`).
2. Fill in the required front matter (`title`, `date`, `lang`, `summary`, `repo`) and write the post.
3. Open a PR. `draft: true` posts show only in `npm run dev` and never ship; the template itself stays a draft.
4. With no published post the whole Lab section and its nav link are hidden, so an empty archive is impossible.

## Add a project

1. The repo must be public under the `FUIJI` account.
2. Copy an existing file in `src/data/projects/` and fill it in: layers go top-first (where data or requests enter), 3–8 of them, every number taken from the repo or its README.
3. Add it to `PROJECTS` in `src/data/projects/index.ts`, in the order it should appear.
4. Open a PR. `npm run verify` enforces the rules (repo URL, slug, layer count, filled fields, plain-SVG drawings).

## Where things live

- Copy and section markup: `src/components/`, with names/links in `src/data/site.ts`
- Project data: `src/data/projects/` (one file per project; `index.ts` sets the page order)
- Pure logic (theme, anatomy math, carousel helpers, lab helpers): `src/lib/`
- Design spec and prototype: `docs/design.md`, `docs/spike/index.html`
- Tests: `tests/unit` (logic) and `tests/dist` (the built `dist/`, including every link and the sitemap)

## Deploy

Merging to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages.
CI (`.github/workflows/ci.yml`) gates every pull request with `npm run verify`.

## Domain switch

Change `site` in `astro.config.mjs`, then set the custom domain and enable Enforce HTTPS under
GitHub → Settings → Pages. Every internal link is root-relative, so nothing else moves.
