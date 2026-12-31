import {
  type Data,
  type Article,
  type Page,
  active,
  routes,
  href,
} from "./index";
import { headings, snippet, clean, originOf, redirects } from "./policy";
export const pageSize = 2;
export function ready(d: Page | Article, now = Date.now()) {
  if (!d.approved || !clean(d.title) || !clean(d.summary) || !headings(d.body))
    return false;
  const prose = d.body.some(
    (b) =>
      b._type === "block" &&
      (!b.style || b.style === "normal") &&
      b.children?.some((c) => clean(c.text)),
  );
  if ("slug" in d) {
    const date = Date.parse(d.date ?? "");
    return (
      !!clean(d.author) &&
      prose &&
      date <= now &&
      (!d.updated ||
        (Date.parse(d.updated) >= date && Date.parse(d.updated) <= now))
    );
  }
  return (
    active.includes(d.routeKey) &&
    (!["stage", "service"].includes(routes[d.routeKey].template) ||
      prose ||
      d.method.length > 0 ||
      d.comparison.length > 0 ||
      d.faq.length > 0 ||
      !!d.sections?.some((s) => s._type === "textFigure"))
  );
}
export function publication(d: Data, now = Date.now()): Data {
  const pages = d.pages.filter((p) => ready(p, now));
  const articles = pages.some((p) => p.routeKey === "insights")
    ? d.articles.filter((a) => ready(a, now))
    : [];
  const paths = new Set([
    ...pages.map((p) => routes[p.routeKey].path),
    ...articles.map((a) => "/insights/" + a.slug),
  ]);
  const titles = new Set<string>(),
    descriptions = new Set<string>();
  for (const doc of [...pages, ...articles]) {
    const { title, description } = snippet(doc, d.settings.name);
    if (titles.has(title) || descriptions.has(description))
      throw Error("Duplicate published title or description");
    titles.add(title);
    descriptions.add(description);
    const anchors = new Set<string>();
    for (const b of doc.body) {
      if (anchors.has(b._key)) throw Error("Duplicate block anchor");
      anchors.add(b._key);
      if (
        b._type === "figure" &&
        (!String(b.src).startsWith("https://cdn.sanity.io/") ||
          (!b.decorative && !String(b.alt ?? "").trim()))
      )
        throw Error("Invalid published figure");
      for (const link of (b.markDefs ?? []) as Parameters<typeof href>[0][])
        check(link);
    }
    if ("slug" in doc) {
      if (redirects.has("/insights/" + doc.slug))
        throw Error("Redirect shadows article");
      for (const slug of doc.related) check({ slug });
    } else
      for (const s of doc.sections ?? []) {
        if (s._type === "readingList")
          for (const slug of s.articles) check({ slug });
        if (s._type === "action")
          check({
            routeKey: s.destination.routeKey ?? undefined,
            external: s.destination.external ?? undefined,
            slug: s.destination.slug ?? undefined,
          });
      }
  }
  function check(link: Parameters<typeof href>[0]) {
    const dest = href(link);
    if (!dest || (dest.startsWith("/") && !paths.has(dest)))
      throw Error("Unresolved published link");
  }
  return { ...d, pages, articles };
}
export function sitemapEntries(release?: { origin: string; published: Data }) {
  if (!release) return [];
  const { origin, published } = release;
  if (!originOf(origin)) throw Error("Invalid site origin");
  const { pages, articles } = publication(published);
  if (!pages.length && published.pages.some((p) => p.approved))
    throw Error("No ready pages");
  const entries: { url: string; lastModified?: string }[] = [];
  for (const page of pages) {
    if (page.seo?.noindex) continue;
    const url = origin + routes[page.routeKey].path;
    entries.push({ url });
    if (page.routeKey === "insights")
      for (let n = 2; n <= Math.ceil(articles.length / pageSize); n++)
        entries.push({ url: url + "?page=" + n });
  }
  for (const a of articles)
    if (!a.seo?.noindex)
      entries.push({
        url: origin + "/insights/" + a.slug,
        lastModified: a.updated || a.date || undefined,
      });
  return entries;
}
export function socialImage(doc: Page | Article, settings: Data["settings"]) {
  const picture =
    doc.seo?.social || ("cover" in doc && doc.cover) || settings.defaultSocial;
  if (!picture) return;
  const url = new URL(picture.src);
  url.search = new URLSearchParams({
    w: "1200",
    h: "630",
    fit: "crop",
    fm: "jpg",
  }).toString();
  if (picture.hotspot) {
    url.searchParams.set("crop", "focalpoint");
    url.searchParams.set("fp-x", String(picture.hotspot.x));
    url.searchParams.set("fp-y", String(picture.hotspot.y));
  }
  return { url: url.href, width: 1200, height: 630, alt: clean(picture.alt) };
}
export function graph(
  url: string,
  settings: Data["settings"],
  crumbs: { path: string; label: string }[],
  article?: Article,
) {
  const { origin, pathname } = new URL(url);
  const org = {
    "@type": "Organization",
    "@id": origin + "/#organization",
    name: clean(settings.name),
    url: origin + "/",
    logo: settings.logo ?? undefined,
    sameAs: settings.profiles ?? undefined,
  };
  const nodes: Record<string, unknown>[] = [];
  if (pathname === "/" || pathname === "/about") nodes.push(org);
  if (pathname === "/")
    nodes.push({
      "@type": "WebSite",
      "@id": origin + "/#website",
      name: org.name,
      url: org.url,
      publisher: { "@id": org["@id"] },
    });
  if (crumbs.length > 1)
    nodes.push({
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumb",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: clean(c.label),
        item: i === crumbs.length - 1 ? url : origin + c.path,
      })),
    });
  if (article)
    nodes.push({
      "@type": "Article",
      "@id": url + "#article",
      mainEntityOfPage: url,
      headline: clean(article.title),
      datePublished: article.date,
      dateModified: article.updated ?? undefined,
      image: socialImage(article, settings)?.url,
      publisher: org,
      author:
        article.author === org.name
          ? { "@id": org["@id"] }
          : { "@type": "Person", name: clean(article.author) },
    });
  return { "@context": "https://schema.org", "@graph": nodes };
}
export function responsive(src: string) {
  const link = (w: number) => src + "?auto=format&fit=max&w=" + w;
  return {
    src: link(960),
    srcSet: [400, 720, 960, 1440]
      .map((w) => link(w) + " " + w + "w")
      .join(", "),
    sizes: "(max-width: 760px) 100vw, 50vw",
    loading: "lazy" as const,
  };
}
