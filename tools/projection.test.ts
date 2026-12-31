import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, parse } from "groq-js";
import { data, active, routes } from "../packages/content";
import { siteQuery } from "../packages/content/query";
import { fixtures } from "../packages/fixtures";
const ref = (id: string) => ({ _type: "reference", _ref: id, _key: id });
const { articles, pages, settings } = fixtures;
const topics = [...new Set(articles.flatMap((a) => a.topics))];
const dataset = [
  { _type: "author", _id: "editorial", title: settings.name },
  ...topics.map((title, i) => ({ _type: "topic", _id: "topic-" + i, title })),
  ...pages.map((p) => ({
    ...p,
    _type: routes[p.routeKey].template === "service" ? "service" : "page",
    _id: p.routeKey,
    related: p.related.map(ref),
  })),
  {
    ...settings,
    _id: "settings",
    _type: "siteSettings",
    nav: settings.nav.map(ref),
    footer: settings.footer.map(ref),
  },
  ...articles.map((a) => ({
    ...a,
    _type: "article",
    _id: a.slug,
    slug: { current: a.slug },
    author: ref("editorial"),
    topics: a.topics.map((t) => ref("topic-" + topics.indexOf(t))),
    services: a.services.map(ref),
    related: a.related.map(ref),
  })),
];
test("GROQ resolves every page and article reference locally", async () => {
  const result = await evaluate(parse(siteQuery), { dataset });
  const parsed = data.parse(await result.get());
  assert.deepEqual(parsed.settings, {
    ...settings,
    locale: null,
    profiles: null,
    logo: null,
    defaultSocial: null,
  });
  assert.deepEqual(
    parsed.pages.map((p) => p.routeKey).sort(),
    active.slice().sort(),
  );
  for (const a of articles) {
    const doc = parsed.articles.find((x) => x.slug === a.slug);
    assert.deepEqual(doc?.services, a.services);
    assert.deepEqual(doc?.topics, a.topics);
    assert.equal(doc?.author, a.author);
    assert.deepEqual(
      doc?.body.map((b) => b._type),
      a.body.map((b) => b._type),
    );
  }
});
test("reject collisions, missing content, and gated keys", () => {
  for (const invalid of [
    { ...fixtures, pages: [...pages, pages[0]] },
    { ...fixtures, articles: [{ ...articles[0], body: [] }] },
    { ...fixtures, pages: [{ ...pages[0], routeKey: "work" }] },
  ])
    assert.equal(data.safeParse(invalid).success, false);
});
import { sitemapEntries } from "../packages/content";
test("empty in review, no hidden pages or undated articles at release", () => {
  assert.deepEqual(sitemapEntries(), []);
  const urls = sitemapEntries({
    origin: "https://example.com",
    published: {
      ...fixtures,
      pages: pages.map((p) =>
        p.routeKey === "about" ? { ...p, seo: { noindex: true } } : p,
      ),
    },
  });
  assert.equal(urls.length, 0);
  assert.ok(
    !urls.some(({ url }) => url.includes("/about") || url.includes("/work")),
  );
});
test("curated sections resolve references while case studies remain private", async () => {
  const decorated = dataset.map((item) =>
    item._id !== "home"
      ? item
      : {
          ...item,
          sections: [
            { _key: "hold", _type: "caseTeaser", title: "Unapproved" },
            {
              _key: "services",
              _type: "serviceGrid",
              title: "Build",
              services: [ref("next")],
            },
            {
              _key: "reading",
              _type: "readingList",
              title: "Read",
              articles: [ref(articles[0].slug)],
            },
            {
              _key: "action",
              _type: "action",
              title: "Next step",
              label: "Start",
              destination: { internal: ref("contact") },
            },
          ],
        },
  );
  const result = await evaluate(parse(siteQuery), { dataset: decorated });
  const home = data
    .parse(await result.get())
    .pages.find((p) => p.routeKey === "home");
  assert.deepEqual(
    home?.sections?.map((s) => s._type),
    ["serviceGrid", "readingList", "action"],
  );
  assert.deepEqual(home?.sections?.[0], {
    _key: "services",
    _type: "serviceGrid",
    title: "Build",
    services: ["next"],
  });
});
