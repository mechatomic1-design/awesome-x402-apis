# Contributing to Awesome x402 APIs

Thanks for helping keep this directory accurate. Listings come from the [x402search](https://x402search.com) verified index, which probes every endpoint with a **read-only GET and never sends a payment**.

## Submit your x402 endpoint

1. Make sure your endpoint responds to an unpaid `GET` with **HTTP 402** and parseable x402 payment requirements (JSON body or `PAYMENT-REQUIRED` header), including price, network and payee.
2. Open an issue titled `Add: <your API name>` with:
   - Endpoint URL (GET)
   - Short description (one or two sentences, no marketing fluff)
   - Category: Public & Gov Data · AI & LLMs · Search & Scraping · Finance & Markets · Developer & Infra · Geo & Weather
   - Price per call (USDC) and supported networks
   - A sample unpaid response: `curl -i <your endpoint URL>` output (status line + 402 body/header). Do **not** include secrets, API keys or payment signatures.
3. On the next refresh, x402search probes the endpoint. If it returns a genuine 402 it is listed as **✅ Live-Verified 402**; otherwise it is listed as **Indexed** until it verifies.

Please don't submit endpoints that require sharing personal data, or that return personal data about individuals.

## Update or remove a listing

Open an issue with the endpoint URL and what changed (new price, moved URL, shut down). Stale or dead endpoints are re-checked on every refresh.

## Embed the "Live-Verified 402" badge

Each endpoint has a detail page and a dynamic SVG badge on x402search. Find your endpoint's page at `https://x402search.com/api/<slug>`; the badge lives at `/badge/<slug>.svg`.

Markdown:

```markdown
[![x402search Live-Verified 402](https://x402search.com/badge/<slug>.svg)](https://x402search.com/api/<slug>)
```

HTML:

```html
<a href="https://x402search.com/api/<slug>"><img src="https://x402search.com/badge/<slug>.svg" alt="x402search Live-Verified 402"></a>
```

Until x402search.com DNS is live, the same badge paths are served by `https://x402search-staging.mechatomic1.workers.dev`. The site-wide badge `/badge/site.svg` shows the current count of Live-Verified 402 APIs.

## Regenerating the README

The README is generated; please don't edit it by hand.

```bash
node scripts/generate-readme.mjs          # writes README.md from data/verified-index.json
node scripts/generate-readme.mjs --check  # fails if README.md is out of date
node --test test/                         # generator + slug parity tests
```

## Scheduled refresh workflow

The ready-to-enable daily refresh workflow is included at [`ci/refresh.yml`](ci/refresh.yml). GitHub only lets repository admins add workflow files through the web UI or a token with the `workflow` scope, so to enable it open **Actions → New workflow → set up a workflow yourself**, paste the contents of `ci/refresh.yml`, and commit it as `.github/workflows/refresh.yml`.
