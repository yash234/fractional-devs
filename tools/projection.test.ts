import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, parse } from "groq-js";
import { data, active, routes } from "../packages/content";
import { siteQuery, sitemapQuery } from "../packages/content/query";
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
const origin = "https://example.com";
async function urlsFor(records: unknown[]) {
  const result = await evaluate(parse(sitemapQuery), { dataset: records });
  return sitemapEntries(origin, await result.get()).map((v) => v.url);
}
test("published routes only need a path and no search exclusion", async () => {
  const service = { _type: "service", routeKey: "aem" };
  const guide = { _type: "article", slug: { current: "standalone" } };
  assert.deepEqual(await urlsFor([]), []);
  for (const doc of [service, guide]) {
    for (const seo of [undefined, {}, { noindex: false }]) {
      assert.deepEqual(await urlsFor([{ ...doc, seo }]), [
        origin +
          (doc === service
            ? "/modernize/aem-to-sanity"
            : "/insights/standalone"),
      ]);
    }
    assert.deepEqual(await urlsFor([{ ...doc, seo: { noindex: true } }]), []);
  }
  assert.deepEqual(await urlsFor([{ _type: "page", routeKey: "work" }]), []);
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

import { tracker } from "../packages/site/events";
import { graph } from "../packages/content";
test("published snapshot follows slug changes, noindex and unpublishing", async () => {
  const records = dataset.map((d) =>
    d._id === "about" ? { ...d, seo: { noindex: true } } : d,
  );
  const urls = await urlsFor(records);
  assert.equal(urls.length, 16);
  assert.ok(urls.includes(origin + "/insights?page=2"));
  assert.ok(!urls.includes(origin + "/about"));
  const old = articles[0].slug;
  const renamed = records.map((d) =>
    d._id === old ? { ...d, slug: { current: "new-slug" } } : d,
  );
  const updated = await urlsFor(renamed);
  const url = origin + "/insights/new-slug";
  assert.ok(
    updated.includes(url) && !updated.includes(origin + "/insights/" + old),
  );
  const result = graph(
    url,
    settings,
    [
      routes.home,
      routes.insights,
      { path: "/insights/new-slug", label: "Guide" },
    ],
    articles[0],
  );
  assert.equal(result["@graph"][1].mainEntityOfPage, url);
  const removed = await urlsFor(renamed.filter((d) => d._id !== old));
  assert.ok(
    !removed.includes(url) && !removed.includes(origin + "/insights?page=2"),
  );
});
test("consent, navigation and server receipt deduplication", () => {
  const events: Record<string, string>[] = [];
  const client = tracker((p) => events.push(p));
  const url = "https://example.com/contact";
  client.visit(url);
  client.consent(true);
  client.visit(url + "?email=private");
  client.visit(url);
  client.visit(url);
  const lead = {
    event: "generate_lead" as const,
    accepted: true,
    receipt: "private",
  };
  client.event({ ...lead, accepted: false });
  client.event(lead);
  client.event(lead);
  client.visit("https://example.com/");
  client.visit(url);
  client.consent(false);
  client.visit("https://example.com/");
  assert.deepEqual(
    events.map((e) => e.event),
    ["page_view", "generate_lead", "page_view", "page_view"],
  );
  assert.ok(!JSON.stringify(events).includes("private"));
});
