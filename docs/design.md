# Personal résumé site: design

Date: 2026-12-07 · Owner: Jirawat Janthong (GitHub `FUIJI`) · Status: approved 2026-12-10

The look, copy and anatomy were settled on a throwaway prototype, kept for reference at
`docs/spike/index.html`. Its copy (hero, About, anatomy layers) is approved and is the source text.
Its code is a reference to port, not a base to keep.

## 1. Intent

A personal site that presents Jirawat's résumé, project work and experiments.

- Most experiments are their own git repo. The site carries the write-up.
- **Primary readers:** hiring managers, recruiters and engineers, in Bangkok and abroad.
  - In 10 seconds they should get who Jirawat is, the work, and the proof.
  - An interviewer who wants more should find depth: the anatomy, "How I work" and Lab posts.
- **Secondary use:** a place to write. Lab posts are technical, in English or Thai.
- **Why now:**
  - The stock-streaming repo is polished and ready to feature.
  - The current placeholder site at `fuiji-stock.duckdns.org` has fake contact details and should go.
  - The résumé PDF needs a home.

**Success:**
- A recruiter gets the point from the hero alone.
- An interviewer can follow the anatomy and How I work back to real numbers.
- Adding a Lab post costs one Markdown file and one PR.

## 2. Goals, non-goals, anti-goals

**Goals**
- An editorial site with one centerpiece: an exploded "anatomy" of each featured project that comes
  apart as you scroll, one project at a time.
- Lab: posts written in Markdown/MDX. Each post is in English or Thai and is tagged with its language.
- About: bio, Path, How I work, Now (currently focused on local LLMs).
- Light and dark themes.
- Static, fast, accessible, and good on phones.
- Free hosting at `https://fuiji.github.io`. Moving to `jirawat.is-a.dev`, and maybe later to a bought
  domain, must not change any path.

**Non-goals (for launch)**
- A Thai translation of the whole site (`/th`). The structure should allow it later without a rewrite.
- Comments, newsletter, analytics, a CMS, site search, RSS.
- Projects without a public repo; a link that opens a given project; wrapping from the last project to
  the first.
- Anything that needs a server.

**Anti-goals (a failure even if it works)**
- Template clichés: skill bars, logo walls, "passionate about", objective statements.
- A home address or age anywhere public. The phone number appears only inside the résumé PDF (owner's
  decision), never in the site's HTML.
- Anything confidential from Infraplus work: client names, internal systems, data. Only what the public
  résumé already says.
- Claims that real work does not back, or Now/Learning lines that are not true on the day they are
  published.
- Heavy JavaScript or WebGL. CSS 3D was enough in the prototype.

## 3. Constraints

- **Stack (decided):**
  - Astro 7, static output: `astro` 7.4.14 on 2026-12-07, which requires `node >= 22.23.4`.
  - MDX: `@astrojs/mdx` 8.1.6.
- **Node:** not installed on the dev machine (WSL Ubuntu) or on Windows. Install Node 24 LTS, or any
  version ≥ 22.23.4.
- **Hosting (decided):** GitHub Pages from a new public repo `FUIJI/fuiji.github.io`.
  - A user site serves at the domain root, so there is no `base` path.
  - Deploys run through GitHub Actions, with Pages source set to "GitHub Actions".
  - Neither the repo nor a local folder exists yet; this doc is its first file.
- **Git (the owner's standing rules):**
  - One branch per change and one PR per branch. The owner reviews and merges.
  - Commit messages are one short line, `<type>: <what>`, with a body only when unavoidable.
  - No AI attribution lines (`Co-Authored-By:`, "Generated with …") in commits or PRs.
- **Privacy:**
  - The phone number appears only inside the résumé PDF (owner's decision, 2026-12-07), never in the
    site's HTML.
  - On 2026-12-07 the owner approved publishing the owner's personal Gmail address on the site and in the public
    PDF.
  - No third-party requests on page load, so fonts are self-hosted with no Google Fonts calls.
- **is-a.dev rules:** at launch the site must be personal, non-commercial, software-related and "at
  least somewhat complete" (not blank), or the subdomain request will be refused.

## 4. Approaches considered

**Build**

| | Approach | Trade-off | Verdict |
|---|---|---|---|
| A | Astro 7 + MDX, static | Content first, no JS by default; content collections with a schema; i18n routing ready for `/th`; output runs on any static host. A new (small) framework to learn. | **Picked** |
| B | Next.js 16 + MDX | Familiar, since the stock-streaming dashboard runs Next 16.2. But React ships on every page, MDX and schemas need extra libraries (e.g. Velite), and static export drops the server features. | Rejected |
| C | Eleventy or plain HTML on the Oracle VM behind the existing Caddy `resume` slot | Already wired and free. But it shares a 1 GB VM with stock-streaming (one outage takes both down), has no PR previews, and the domain says "stock". | Rejected |

**Hosting**

- **GitHub Pages (picked):** free, and code, CI and hosting all live in GitHub. There are no per-PR
  preview URLs, so preview locally before merging.
- **Vercel Hobby:** proposed first, then dropped. The owner wants it free through GitHub, and the site
  is fully static.
- **Cloudflare Pages and Netlify:** equivalent to Vercel for this site.

**Domain**

- **Now:** `fuiji.github.io`. Free, stable, no approval needed.
- **Next:** `jirawat.is-a.dev`.
  - Free and community-run. Volunteers review the request PR.
  - The site must already be live.
  - The maintainers do not accept AI-generated PRs, so the owner writes and submits the request in
    person (section 5.10).
- **Maybe later:** a bought domain such as `jirawat.dev` (~US$12–15 a year). It would add email
  forwarding and `stock.<domain>` for the stock project.
- **Rejected:**
  - DuckDNS: it can only set A/AAAA records, so it cannot point a CNAME at Pages.
  - Some corporate filters block dynamic-DNS domains.

## 5. Decided design

### 5.1 Visual system

**Theme tokens (from the prototype; keep the exact values)**

```
light  --paper #f3f0e9  --ink #121212  --muted #6b6760  --line #d9d3c7
       --slab #fbf9f4   --slab-edge #e4ddcf  --slab-side #d3cab8
       --accent #c2410c --glow rgba(194,65,12,.18)
dark   --paper #09090b  --ink #f1ece2  --muted #8d877c  --line #26252a
       --slab #141418   --slab-edge #24232a  --slab-side #1b1a20
       --accent #d4af37 --glow rgba(212,175,55,.22)
```

**Theme behaviour**
- Light by default.
- One toggle button reads "Dark" or "Light".
- *Decision:* remember the choice in `localStorage`, and set it from an inline script in `<head>`
  so the page never flashes the wrong theme.

**Type**
- **Inter Tight** 400/500 for body and headings. Headings use weight 500, never bold.
- **Instrument Serif** italic for accent words, in `--accent`.
- **JetBrains Mono**, uppercase, 12px, for labels.
- **Anuphan** 400/500 as the Thai fallback in every font stack. None of the Latin fonts has Thai glyphs.
- Use `:lang(th) { line-height: 1.75 }`.
- Titles in Lab rows use weight 500. Otherwise the browser fakes a bold for Thai, which looks heavier
  than the English next to it.
- The italic accent only works for Latin text. Thai headings get emphasis from weight or colour.

**Layout**
- Editorial: generous whitespace, 1px rules, `clamp()` type sizes.
- Breakpoints as in the prototype: 860px, and 560px, where the surname is hidden in the nav.

### 5.2 Site map

- **Home page sections, in the order the owner chose:** Hero → Lab → About → Work (anatomy) → Contact.
- **Nav:** name · Lab · About · Work · Résumé · theme toggle.
- **Routes:**
  - `/`
  - `/lab/<slug>/` for each Lab post
  - `/resume.pdf`
  - a custom `404`
- *Decision:* About and Work are sections of the home page, linked as `#about` and `#anatomy`, with no
  separate pages at launch.

### 5.3 Hero

Copy as in the prototype:
- **Kicker:** "Data, AI infrastructure & backend platform engineer · Bangkok".
- **H1:** "I build what sits between raw data and *the people who use it.*"
- **Sub line:** "Pipelines, data platforms, inference APIs and the infrastructure they run on. 3+ years
  shipping them to production."
- **Buttons:** "Download résumé (PDF)" goes to `/resume.pdf`. "See how a system comes apart ↓" goes to
  `#anatomy`.
- **Proof row:** 400K+, ~70%, ~135 MB, 260+, each with the caption from the prototype.

### 5.4 Lab

**Content collection `lab`** in `src/content/lab/`. The schema (Zod) fails the build on missing or
invalid fields:

```
title:   string
date:    date
lang:    'en' | 'th'
summary: string            # one line, shown in the list
repo:    url | 'private'
tags:    string[]           # optional
draft:   boolean            # default false; drafts never reach production
```

**On the home page**
- Posts are listed newest first.
- Each row shows the date (YYYY-MM), the title, an EN/TH pill, the summary, and a repo link or
  "private".

**Post pages**
- They show the title, date, language, a repo link and the body.
- The post's `lang` is set on its root element, so the `:lang(th)` rules apply.

**Launch posts (the owner can swap them)**
- **Source:** `~/projects/llm-test`, a local RAG proof of concept.
  - Ollama with Typhoon 2.5 (Qwen3 4B) as the default model and Qwen 27B Q4 for detailed answers.
  - `bge-m3` embeddings, stored in pgvector.
  - Runs CPU-only in WSL: 16 cores, 11 GB RAM.
  - Includes `needle_test.py`.
- **Post 1:** "Local RAG on a machine with no GPU".
  - The question, the setup, and what was measured:
    - answer time, 4B vs 27B
    - RAM
    - answers and citations correct on a fixed set of 10 questions
  - Then results, what broke, what's next, and how to run it.
- **Post 2 (short):** the needle test. Does the 27B model find codes hidden at 16k, 32k and 60k tokens,
  and how long does prefill take?
- **Numbers:** every number comes from a real run. None exist yet, so the plan includes running the
  measurements. Nothing is estimated or invented.
- **The repo isn't publishable yet:** it has no git and an empty README. Before it goes public:
  - `git init`, with a `.gitignore` that keeps out `.venv` (5.7 GB).
  - Write a README.
  - Confirm that `sample_data` is generated, not real files.
  - Rename it, for example to `local-rag-th`.
  - The owner makes the repo public after review.
- **Writing:** the builder drafts both posts from the repo and the measured results, and the owner checks
  them before publishing.

**No posts yet (decision)**
- If no published post exists, the Lab section and its nav link are not rendered, rather than showing an
  empty state.

### 5.5 About

The copy is approved as it stands in the prototype; the owner approved it on 2026-12-07:
- **Bio:** studied geography → "think in scales" and how an index works; since 2023 pipelines, data
  platforms and inference services; now focused on local LLMs.
- **Facts list:** Bangkok; Data Engineer · Infraplus · since Jul 2023; B.Sc. Geography & Geoinformatics ·
  Kasetsart University · 2023.
- **Path:**
  - 2023: KU, with the "Think in scales" and "Know how the index works" lines.
  - 2023 onward: Infraplus, in three strands (Spatial, Platform, Local AI).
  - 2026: stock-streaming, with the line "Most of the work was deciding what not to run".
- **How I work:** measure against a baseline; make reruns safe; late data is a design decision; deploys
  should be boring. Each has its evidence line.
- **Now, "updated Dec 2026":** Building, Learning, Open to, all about local and on-prem LLMs.
  - Every Now line must be true on launch day; the owner re-reads them before launch.
  - The "updated" date changes whenever the block changes.

### 5.6 Work: the anatomy

**Port the prototype's anatomy behaviour as it is** — now per project
- A sticky stage; its height follows the active project: `100vh + layers × 60vh` (stock-streaming's
  7 layers give 520vh).
- A CSS 3D stack: `rotateX(57deg) rotateZ(-45deg + p·12deg)`, with each layer pushed out along Z.
- Each project has its own layer count; every layer has its own SVG face drawing.
- A HUD card for the active layer, an index of layers on the right, and a progress line.
- Layers above the active one lift away so its face shows.
- Only the drawings are dimmed, never the layers: opacity on a preserve-3d element flattens it.
- Vanilla JS in an Astro component; no UI framework.

**Heading**
- Over all projects: "Anatomy of *the systems I build*". Sub line: "Each project taken apart one layer
  at a time. Scroll and the stack separates; swipe sideways or use the arrows for the next project."
- The nav link "Work" and the hero button still go to `#anatomy`.

**Switching projects**
- A switcher bar at the top of the sticky stage, below the fixed nav: a previous button, one tab per
  project ("01 stock-streaming", "02 backend-twitter-api"), a next button, and the active project's
  links ("Repo ↗", plus "Live dashboard ↗" where there is one).
- The tabs follow the ARIA tabs pattern; ←/→ move between tabs when focus is in the tab list.
- Previous is disabled on the first project, next on the last.
- On narrow screens (≤560px) the tabs collapse to "01 / 02 · name"; no horizontal overflow at 320px.
- Touch: a sideways swipe of at least 48px with |dx| > 1.5·|dy| switches; vertical scrolling stays
  native (`touch-action: pan-y` on the stage).
- Trackpad: sideways wheel deltas add up past a threshold, one switch per gesture plus a short
  cooldown; sideways wheel events over the stage call `preventDefault`; vertical wheel is never blocked.
- What a switch does: the outgoing stack slides out toward the side it left by, the incoming one in
  from the other side (about 450ms); the stage takes the new project's height; if the reader is inside
  the stage the page jumps to the start of it, so the new project opens on its intro card; the HUD,
  index, progress and links switch.
- On the last layer of any project but the last, the next button is highlighted and shows
  "Next: <name>".

**Static view**
- With no JS, or under `prefers-reduced-motion`: every project renders one after another — its name,
  its stack already separated and still, its intro, its layer list and its links. The switcher is not
  shown.

**Project data**
- One file per project in `src/data/projects/`, plus an ordered list in `src/data/projects/index.ts`.
  Each holds `slug`, `name`, `repo`, an optional `live` link, the intro card (label, count, title,
  text) and the layers (name, tech, what, stat, statText, svg).
- Rules a test enforces: `repo` is `https://github.com/FUIJI/<name>` (checked public before the PR);
  `slug` is lowercase-hyphen and unique; 3–8 layers, every field filled; the intro count matches the
  layer count.
- Adding a project costs one data file, one line in the list and one PR.

**backend-twitter-api** (from its README and code; the owner re-reads before merge)

| # | Name | Tech | What | Stat | Stat text |
|---|---|---|---|---|---|
| 1 | Request | FastAPI · two GET endpoints | Recent tweets for a hashtag or a user, plus /health. Each endpoint bounds its limit. | 10–100 | limit for hashtags · 5–100 for users |
| 2 | Validation | Path and Query rules | A hashtag holds only word characters, Thai included, so it cannot change the search query; usernames follow X's 1–15 rule. | 422 | before X is ever called |
| 3 | Service | TwitterService · Pydantic | Strips # and @ and builds every tweet in one flat JSON shape. | 1 shape | account, date, hashtags, counts, text |
| 4 | X client | httpx · lifespan · Depends | One HTTP client for the app's lifetime, injected, so tests swap in a fake without a token. | 0 SDKs | two GETs don't need one |
| 5 | Error mapping | Exception handlers | The one place errors become HTTP answers: an unknown user is a 404, X's rate limit a 429 with Retry-After. | 404 · 429 · 502 | instead of a generic 500 |
| 6 | Tests & CI | pytest · MockTransport · Actions | Tests never call X: the client runs against httpx.MockTransport, the routes against a fake service. | 0 | calls to X in the test suite |

- Links: "Repo ↗" `https://github.com/FUIJI/backend-twitter-api`. No live link.

### 5.7 Contact

- **Heading:** a small "Contact" label in the mono label style. The headline "Running models on your
  own hardware? Let's talk." was removed (owner, 2026-12-16).
- **Links:**
  - LinkedIn (`linkedin.com/in/jirawat-janthong`)
  - GitHub (`github.com/FUIJI`)
  - Résumé (PDF)
  - Email: the owner's personal Gmail address.
    - *Decision:* a few lines of JS build the `mailto:` link, so simple scrapers don't find the address in
      the HTML.
    - Without JS, it shows as `jirawat.j4n [at] gmail.com`.
    - If the owner later sets up email on a domain of their own (for example forwarding through MX records on
      is-a.dev), only this one value changes.

### 5.8 Résumé PDF

- The site serves one PDF at `/resume.pdf`: the **general Data + AI version** (the master).
  - The role-specific copies stay for direct applications.
  - *Decision; the owner can correct it.*
- It must fit on **one page**. Today Education spills alone onto page 2, which looks unfinished.
- Fix one bullet. Today it says the labeled evaluation set benchmarks the 3-day outlooks. In fact the
  labeled set measures the **news triage**, and the outlooks are scored against a **naive baseline**.
- The phone number and email stay in it (owner's decision, 2026-12-07).
- The repo is public and git keeps history, so commit only the final file.
- **The file (received 2026-12-10):** exported from the owner's master résumé document.
  - Checked: one page, the bullet fixed, phone and email kept.
  - Copy it to `public/resume.pdf`.
  - Check its PDF metadata (title, author) before committing.
- The hero button, the nav and Contact all link to it, so launch waits for the file. Before launch, check
  that it exists.

### 5.9 Repo, CI and deploy

- **Repo:** `FUIJI/fuiji.github.io`, public, default branch `main`.
  - Move this doc and `docs/spike/` in as the first commit.
  - Write a short README: what the site is, how to run it, how to add a Lab post.
- **CI on every PR:** install, `astro check`, build. The build fails on any content-schema error.
- **Deploy on push to `main`:** build, then publish to Pages with the official Pages actions or
  `withastro/action`.
- **`site` in the Astro config:** `https://fuiji.github.io` for now. Switching domains changes only this
  value.
- **Sharing (decisions):**
  - Page titles like "Jirawat Janthong · Data & AI infrastructure engineer", plus a meta description.
  - One static Open Graph image made from the hero.
  - `@astrojs/sitemap` and canonical URLs.
- **Accessibility (decisions):**
  - Landmarks, a skip link and visible focus.
  - The theme toggle exposes its state.
  - Text contrast meets WCAG AA in both themes; check `--muted` especially.

### 5.10 Launch, then domain steps

1. Launch at `https://fuiji.github.io`.
   - At the same time, open a separate PR in the stock-streaming repo. It redirects the root of
     `fuiji-stock.duckdns.org` to `https://fuiji.github.io` in `deploy/caddy/Caddyfile`, and retires the
     nginx `resume` placeholder with its fake contact details.
   - Leave `api.fuiji-stock.duckdns.org` untouched.
   - How the Caddy change reaches the VM follows that repo's runbook, and the owner merges that PR.
   - Once a custom domain is set later, GitHub Pages takes the redirect on from `fuiji.github.io`.
2. **The owner** submits the is-a.dev request in person, per the maintainers' policy:
   - Fork `is-a-dev/register` and add `domains/jirawat.json`:
     ```json
     { "owner": { "username": "FUIJI" }, "records": { "CNAME": "fuiji.github.io" } }
     ```
   - Fill in the PR template, with the site link and a screenshot.
3. After the PR is merged:
   - In Pages settings, set the custom domain to `jirawat.is-a.dev` and enable "Enforce HTTPS".
   - Change `site` to `https://jirawat.is-a.dev`.
   - GitHub then redirects `fuiji.github.io` to the new domain.
4. Point every link at the new address: the GitHub profile website field, LinkedIn, the résumé PDF.

## 6. Owner decisions and what is still pending

- **Email** (owner, 2026-12-07): the owner's personal Gmail address on the site and in the PDF.
- **Phone** (owner, 2026-12-07): stays in the PDF, never in the site's HTML.
- **Public résumé PDF** (owner, 2026-12-10): received and checked, on one page with the bullet fixed
  (5.8).
- **Lab at launch** (the owner can swap it): two posts from `llm-test` (5.4).

## 7. Left to the builder

- Component and file layout, and how the CSS is organised (global tokens plus scoped styles is fine).
- How fonts are loaded, as long as they are self-hosted (e.g. `@fontsource` packages).
- How the Open Graph image is made.
- Checks beyond `astro check` and the build, such as a link check. Keep them light.
