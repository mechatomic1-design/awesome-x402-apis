import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "../scripts/generate-readme.mjs";
import { buildSlugs, CATEGORY_ORDER } from "../scripts/slugs.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IDX = JSON.parse(readFileSync(path.join(repo, "data", "verified-index.json"), "utf8"));
const README = readFileSync(path.join(repo, "README.md"), "utf8");

test("bundled data snapshot carries no email addresses", () => {
  assert.doesNotMatch(readFileSync(path.join(repo, "data", "verified-index.json"), "utf8"), /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
});

test("README.md is generated deterministically and up to date", () => {
  assert.equal(generate(IDX), README);
  assert.equal(generate(JSON.parse(JSON.stringify(IDX))), generate(IDX));
});

test("counts match verified-index.json", () => {
  const verified = IDX.endpoints.filter((e) => e.verified_402).length;
  assert.equal(IDX.endpoints.length, 619);
  assert.equal(verified, 554);
  assert.ok(README.includes("**" + verified + " Live-Verified 402 endpoints** out of **" + IDX.endpoints.length + " indexed**"));
  for (const c of CATEGORY_ORDER) {
    const rows = IDX.endpoints.filter((e) => e.category === c);
    assert.ok(README.includes("## " + c + "\n\n" + rows.length + " indexed · " + rows.filter((e) => e.verified_402).length + " Live-Verified 402"), c);
  }
  assert.equal((README.match(/✅ Live-Verified 402 \|/g) || []).length, verified + IDX.endpoints.filter((e) => e.featured && e.own_service && e.verified_402).length);
});

test("every endpoint has an x402search detail link with its deterministic slug; featured JobLockHQ APIs present", () => {
  const slugs = buildSlugs(IDX.endpoints);
  for (const e of IDX.endpoints) assert.ok(README.includes("(https://x402search.com/api/" + slugs.byId.get(e.id) + ")"), e.id);
  for (const frag of ["deposit-limits?region=CA", "gov-contracts?state=TX", "census-permits?state=CO", "api.joblockhq.com/joblock/permits", "/api/v1/permits?city=minneapolis-mn"]) assert.ok(README.includes(frag), frag);
  assert.equal(IDX.endpoints.filter((e) => e.featured && e.own_service).length, 14);
});

test("no secrets or local paths in generated output", () => {
  assert.doesNotMatch(README, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  assert.doesNotMatch(README, /127\.0\.0\.1|localhost|\/workspace|ghp_|sk_live|BEGIN [A-Z ]*PRIVATE KEY/);
});
