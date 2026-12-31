import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canonicalOrigin,
  siteOrigin,
  originOf,
  snippet,
  redirectMap,
  headings,
} from "./index";
test("each project gets its own origin without release flags", () => {
  for (const brand of ["framework", "volt"] as const) {
    const host = "fractional-devs-" + brand + ".vercel.app";
    assert.equal(siteOrigin({}, brand), "https://" + host);
    assert.equal(canonicalOrigin({}, brand, host), "https://" + host);
    assert.equal(canonicalOrigin({}, brand, host, true), undefined);
    assert.equal(canonicalOrigin({}, brand, "other.com"), undefined);
    assert.equal(
      siteOrigin({ SITE_ORIGIN: "https://example.com" }, brand),
      "https://example.com",
    );
    assert.equal(
      siteOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "demo.vercel.app" }, brand),
      "https://demo.vercel.app",
    );
  }
  for (const x of [
    "http://example.com",
    "https://localhost",
    "https://foo.com/x",
    "https://user@foo.com",
    "https://*.foo.com",
  ])
    assert.equal(originOf(x), undefined);
});
test("editorial validation", () => {
  assert.deepEqual(
    snippet(
      {
        title: " Hello\u200b | FD | FD",
        summary: " text ",
        seo: { description: "  " },
      },
      "FD",
    ),
    { title: "Hello | FD", description: "text" },
  );
  assert.ok(
    !headings([{ style: "h1" }]) &&
      !headings([{ style: "h2" }, { style: "h4" }]),
  );
  const row = { from: "/old", to: "/build", reason: "replaced" };
  assert.equal(redirectMap([row]).get(row.from)?.to, row.to);
  for (const bad of [
    { to: "//host.com" },
    { to: "/old" },
    { from: "/work" },
    { from: "/build" },
    { from: "/old" },
  ])
    assert.throws(() => redirectMap([row, { ...row, ...bad }]));
});
