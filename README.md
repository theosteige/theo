# theosteiger.com

Theo Steiger's personal website: a zero-build static site deployed to GitHub Pages, paired with two Cloudflare Workers for game journals (Cloudflare D1) and Spotify now-playing status.

## Architecture & layout

| Path | Responsibility |
| --- | --- |
| `public/` | Everything published to `https://theosteiger.com` via GitHub Pages. Each `<route>/index.html` maps to `/<route>/`. Shared styles live in `public/style.css`; shared header/contact + Spotify behavior loads via `public/site.js` and `public/now-playing.js`. |
| `drafts/` | Unpublished pages kept outside `public/` so they cannot be reached in production. See [`reference/production-pages.md`](reference/production-pages.md). |
| `workers/scores.js` | Cloudflare Worker (`wrangler.jsonc`, `api.theosteiger.com`) backed by D1 for `/scores`, `/practice-time`, `/card-memory`, and `/typing`. Public `GET`, Bearer `WRITE_KEY` `POST`. |
| `workers/spotify.js` | Cloudflare Worker (`wrangler.spotify.jsonc`, `spotify-api.theosteiger.com`) returning sanitized Spotify now-playing metadata. |
| `migrations/` | Ordered, additive D1 SQL migrations (`0001`–`0006`). |
| `tests/` | Automated Node (`node:test`) unit, integrity, SQLite/Worker, and Playwright browser regression tests. |
| `scripts/` | Operational utilities: live production inventory audit (`audit-production.mjs`) and Spotify OAuth helper (`spotify-authorize.mjs`). |
| `reference/` | Deeper operational & design notes (`production-pages.md`, `typing-test.md`, `website-architecture.html`, `reading-cover-sources.json`). |

## Local development

Serve `public/` over HTTP (do not open HTML via `file://`, as root-relative assets and ES modules require a server):

```bash
python3 -m http.server 4321 --directory public
```

Then open <http://127.0.0.1:4321>.

To preview a page from `drafts/` locally, temporarily copy its folder into `public/` and remove it before committing.

## Testing

Requires Node 22.13+ (for built-in `node:sqlite`).

```bash
# Run all syntax, unit, worker, SQLite migration, and site-integrity tests
node --test tests/*.test.mjs
```

[`verify.yml`](.github/workflows/verify.yml) runs these and the browser tests on every pull request and before every deploy.

Browser regression tests (require the local preview server on port 4321, Playwright, and Chrome; `PLAYWRIGHT_MODULE` can point to a Playwright installed elsewhere):

```bash
node tests/typing-caret.browser.mjs
node tests/typing-flow.browser.mjs
```

Live production route & draft-offline audit:

```bash
node scripts/audit-production.mjs report.json
```

## Deployment

Static site deployment runs automatically on push to `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow first runs all tests and stops if one fails, then verifies all four live scores API routes, injects `SCORE_API_URL` and `SPOTIFY_API_URL` into the relevant HTML pages, and publishes `public/` to GitHub Pages.

When schema or Worker changes are included, deploy in order:

```bash
# 1. Apply D1 migrations
npx wrangler d1 migrations apply mental-math --remote

# 2. Deploy the modified Worker(s)
npx wrangler deploy --config wrangler.jsonc
npx wrangler deploy --config wrangler.spotify.jsonc

# 3. Push static site changes to main
git push origin main
```

## Releasing a draft page

1. Move the page folder from `drafts/<route>/` to `public/<route>/`.
2. Link it in `public/index.html` (Table of Contents) or `public/side-quests/index.html`.
3. Update route expectations in `tests/site-integrity.test.mjs` and `tests/production-deployment.test.mjs`.
4. Run `node --test tests/*.test.mjs` and push to `main`.
