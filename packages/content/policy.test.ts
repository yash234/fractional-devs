import { test } from "node:test";
import assert from "node:assert/strict";
import { release, originOf, snippet, redirectMap, headings } from "./index";
const env = {
  SITE_ORIGIN: "https://example.com",
  CONTENT_MODE: "published",
  PRIMARY_BRAND: "volt",
  SEO_INDEXING_ENABLED: "true",
  VERCEL_ENV: "production",
  SANITY_PROJECT_ID: "test",
  SANITY_DATASET: "published",
};
test("only the designated published site can open", () => {
  for (const key of Object.keys(env))
    assert.equal(
      release({ ...env, [key]: "" }, "volt", "example.com"),
      undefined,
    );
  for (const x of [
    "http://example.com",
    "https://localhost",
    "https://host.vercel.app",
    "https://foo.com/x",
    "https://user@foo.com",
    "https://*.foo.com",
  ])
    assert.equal(originOf(x), undefined);
  assert.equal(release(env, "framework", "example.com"), undefined);
  assert.equal(release(env, "volt", "other.com"), undefined);
  assert.equal(release(env, "volt", "example.com", true), undefined);
  assert.deepEqual(release(env, "volt", "example.com"), {
    origin: env.SITE_ORIGIN,
    gtm: undefined,
  });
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
