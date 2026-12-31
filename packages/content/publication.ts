import type {} from "@sanity/client";
import type { SitemapQueryResult } from "./sanity.generated";
import {
  type Data,
  type Article,
  type Page,
  active,
  routes,
  slug,
} from "./index";
import { clean, originOf } from "./policy";
export const pageSize = 2;
export function sitemapEntries(
  origin: string,
  { pages, articles }: SitemapQueryResult,
) {
  if (!originOf(origin)) throw Error("Invalid site origin");
  const entries: { url: string; lastModified?: string }[] = [];
  const valid = articles.filter((a) => slug.safeParse(a.slug).success);
  for (const key of active) {
    if (!pages.some((p) => p.routeKey === key)) continue;
    const url = origin + routes[key].path;
    entries.push({ url });
    if (key === "insights")
      for (let n = 2; n <= Math.ceil(valid.length / pageSize); n++)
        entries.push({ url: url + "?page=" + n });
  }
  const seen = new Set<string>();
  for (const a of valid) {
    if (a.noindex) continue;
    const url = origin + "/insights/" + a.slug;
    if (seen.has(url)) continue;
    seen.add(url);
    const date = a.updated || a.date;
    entries.push({
      url,
      lastModified:
        date && Number.isFinite(Date.parse(date)) ? date : undefined,
    });
  }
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
