#!/usr/bin/env node
// Deterministic README generator for awesome-x402-apis.
// Reads the x402search verified index (../x402search/data/verified-index.json when in the monorepo workspace,
// otherwise the bundled data/verified-index.json) and writes README.md.
// Usage: node scripts/generate-readme.mjs [--check]   (--check exits 1 if README.md is out of date)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORY_ORDER, CATEGORY_SLUGS, buildSlugs, canonCategory } from "./slugs.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");
const SITE = "https://x402search.com";
const BADGE_HOST = process.env.X402SEARCH_BADGE_BASE || "https://x402search-staging.mechatomic1.workers.dev";

export function resolveIndexPath() {
  if (process.env.X402_INDEX_PATH) return process.env.X402_INDEX_PATH;
  const sibling = path.resolve(repo, "..", "x402search", "data", "verified-index.json");
  return existsSync(sibling) ? sibling : path.join(repo, "data", "verified-index.json");
}

const NET = { "eip155:8453": "Base", base: "Base", "solana:5eykt4usfv8p8njdtrepy1vzqkqzkvdp": "Solana", solana: "Solana", "eip155:137": "Polygon", "eip155:42161": "Arbitrum", "eip155:43114": "Avalanche", "eip155:56": "BNB Chain", "eip155:10": "Optimism", "eip155:1": "Ethereum", "xrpl:0": "XRPL", "stellar:pubnet": "Stellar" };
const netName = (n) => NET[String(n).toLowerCase()] || String(n);
const redactEmails = (s) => String(s ?? "").replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[contact email removed]");
const cell = (s) => redactEmails(s).replace(/\r?\n/g, " ").replace(/\|/g, "\\|").replace(/</g, "&lt;").replace(/>/g, "&gt;").trim();
const price = (e) => (e.price_usdc != null ? "$" + e.price_usdc : "—");
function networks(e) {
  const n = [...new Set((e.networks || []).map(netName))];
  if (!n.length) return "—";
  return n.length > 3 ? n.slice(0, 3).join(", ") + " +" + (n.length - 3) : n.join(", ");
}
const status = (e) => (e.verified_402 ? "✅ Live-Verified 402" : "• Indexed");
const short = (s, n = 140) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; };
const sortRows = (a, b) => Number(!!b.featured) - Number(!!a.featured) || Number(!!b.verified_402) - Number(!!a.verified_402) || (a.price_usdc ?? 1e9) - (b.price_usdc ?? 1e9) || String(a.name).localeCompare(String(b.name)) || String(a.url).localeCompare(String(b.url));

export function generate(index) {
  const eps = index.endpoints || [];
  const slugs = buildSlugs(eps);
  const verified = eps.filter((e) => e.verified_402).length;
  const snapshot = String(index.generated_at || "").slice(0, 10);
  const link = (e) => SITE + "/api/" + slugs.byId.get(e.id);
  const L = [];
  L.push("# Awesome x402 APIs", "");
  L.push("[![Awesome](https://awesome.re/badge.svg)](https://awesome.re) [![Live-Verified 402 endpoints](" + BADGE_HOST + "/badge/site.svg)](" + SITE + "/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)", "");
  L.push("A curated, **delivery-verified** directory of pay-per-call [x402](https://www.x402.org/) APIs for AI agents. Every listing is probed by [x402search](" + SITE + ") with a read-only GET (no payment sent) and marked **Live-Verified 402** only when it returns a genuine, parseable HTTP 402 payment requirement.", "");
  L.push("**" + verified + " Live-Verified 402 endpoints** out of **" + eps.length + " indexed** across " + CATEGORY_ORDER.length + " categories · snapshot " + snapshot + ".", "");
  L.push("> 🔎 Search, filter and inspect every endpoint at **" + SITE + "** — category pages: " + CATEGORY_ORDER.map((c) => "[" + c + "](" + SITE + "/category/" + CATEGORY_SLUGS[c] + ")").join(" · ") + ".", "");
  L.push("## Contents", "");
  L.push("- [Featured: Public & Gov Data](#featured-public--gov-data)");
  for (const c of CATEGORY_ORDER) L.push("- [" + c + "](#" + c.toLowerCase().replace(/&/g, "").replace(/\s+/g, "-").replace(/-+/g, "-") + ")");
  L.push("- [Add your API](#add-your-api)", "- [Legend](#legend)", "");

  const featured = eps.filter((e) => e.featured && e.own_service).sort(sortRows);
  L.push("## Featured: Public & Gov Data", "");
  L.push("**JobLockHQ / Overload Studio public-record data APIs** — certified, aggregate-only permit intelligence for US & Canadian cities, US + Canada contractor deposit-limit compliance, US federal small-dollar (<$50k) contract awards (live from USAspending.gov) and US Census building-permit totals. Zero personal data.", "");
  L.push("| API | Status | Price (USDC) | Networks | Details |", "|---|---|---|---|---|");
  for (const e of featured) L.push("| [" + cell(e.name) + "](" + e.url + ") | " + status(e) + " | " + price(e) + " | " + networks(e) + " | [x402search](" + link(e) + ") |");
  L.push("");

  for (const c of CATEGORY_ORDER) {
    const rows = eps.filter((e) => canonCategory(e.category) === c).sort(sortRows);
    const v = rows.filter((e) => e.verified_402).length;
    L.push("## " + c, "");
    L.push(rows.length + " indexed · " + v + " Live-Verified 402 · [category page](" + SITE + "/category/" + CATEGORY_SLUGS[c] + ")", "");
    L.push("| API | Description | Status | Price (USDC) | Networks | Details |", "|---|---|---|---|---|---|");
    for (const e of rows) L.push("| [" + cell(e.name) + "](" + e.url + ") | " + cell(short(e.description)) + " | " + status(e) + " | " + price(e) + " | " + networks(e) + " | [x402search](" + link(e) + ") |");
    L.push("");
  }

  L.push("## Add your API", "");
  L.push("See [CONTRIBUTING.md](CONTRIBUTING.md). In short: make sure your endpoint answers an unpaid GET with a parseable HTTP 402, open an issue with its URL, and embed the Live-Verified 402 badge once it is verified.", "");
  L.push("## Legend", "");
  L.push("- ✅ **Live-Verified 402** — the latest read-only probe received HTTP 402 with parseable x402 payment requirements.");
  L.push("- • **Indexed** — listed from a public x402 directory, but the latest probe did not return a parseable 402 (for example it needs query parameters, was unreachable, or did not enforce payment on GET).");
  L.push("- Prices are per call in USDC as advertised in the 402 challenge. Always re-check the live 402 response before paying.", "");
  L.push("---", "", "Maintained by Overload Studio (Alberta, Canada). Listings are informational; x402search is not affiliated with the listed third-party providers.", "");
  return L.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const index = JSON.parse(readFileSync(resolveIndexPath(), "utf8"));
  const out = generate(index);
  const target = path.join(repo, "README.md");
  if (process.argv.includes("--check")) {
    const cur = existsSync(target) ? readFileSync(target, "utf8") : "";
    if (cur !== out) { console.error("README.md is out of date"); process.exit(1); }
    console.log("README.md is up to date");
  } else {
    writeFileSync(target, out);
    console.log("Wrote README.md: " + index.endpoints.length + " endpoints, " + index.endpoints.filter((e) => e.verified_402).length + " live-verified 402");
  }
}
