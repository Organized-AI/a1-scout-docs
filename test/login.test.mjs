import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../src/index.js";

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("/login goes to the dashboard's own sign-in and forwards nothing", async () => {
  const env = { DASHBOARD_URL: "https://dash.test" };
  const r = await worker.fetch(new Request("https://scout.test/login?next=https://evil.test"), env);
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "https://dash.test/login");
  assert.equal(r.headers.get("set-cookie"), null);
});

test("the home page links to /login, and the Worker runs for it", () => {
  assert.match(read("public/index.html"), /<a class="pill" href="\/login">Sign in<\/a>/);
  assert.match(read("wrangler.jsonc"), /"run_worker_first": \["\/api\/\*", "\/login"\]/);
});
