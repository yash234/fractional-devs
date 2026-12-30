import { test } from "node:test";
import assert from "node:assert/strict";
import { keys, active, trail, routes, resolve, href } from "./index";
test("canonical registry", () => {
  assert.equal(new Set(keys.map((k) => routes[k].path)).size, 18);
  assert.equal(active.length, 13);
  for (const key of keys) {
    assert.equal(trail(key)[0], "home");
    assert.equal(
      resolve(routes[key].path)?.key,
      active.includes(key) ? key : undefined,
    );
  }
  assert.deepEqual(trail("aem"), ["home", "capabilities", "modernize", "aem"]);
  assert.deepEqual(trail("sanity"), [
    "home",
    "capabilities",
    "build",
    "sanity",
  ]);
});
test("reserved and unsafe destinations", () => {
  for (const path of [
    "/insights/contact",
    "/work/foo",
    "/insights/a/b",
    "/services",
    "/insights/..",
    "/insights/Bad",
  ])
    assert.equal(resolve(path), undefined);
  for (const external of [
    "javascript:alert(1)",
    "//example.com",
    "data:text/html,foo",
  ])
    assert.equal(href({ external }), undefined);
  assert.equal(resolve("/insights/a-b")?.article, "a-b");
});
