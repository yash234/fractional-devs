import { z } from "zod";
export type Brand = "framework" | "volt";
type Template =
  | "home"
  | "hub"
  | "stage"
  | "service"
  | "listing"
  | "about"
  | "contact"
  | "work";
interface Route {
  path: string;
  label: string;
  template: Template;
  parent?: string;
  priority: "P1" | "P2";
  indexability: boolean;
}
function route(
  path: string,
  label: string,
  template: Template,
  parent?: string,
  deferred = false,
): Route {
  return {
    path,
    label,
    template,
    parent,
    priority: deferred ? "P2" : "P1",
    indexability: !deferred && template !== "work",
  };
}
export const routes = {
  home: route("/", "Home", "home"),
  capabilities: route("/capabilities", "Capabilities", "hub", "home"),
  advisory: route("/advisory", "Assess & plan", "stage", "capabilities"),
  modernize: route("/modernize", "Modernize", "stage", "capabilities"),
  migration: route(
    "/modernize/to-sanity",
    "Migrate to Sanity",
    "service",
    "modernize",
  ),
  aem: route(
    "/modernize/aem-to-sanity",
    "AEM to Sanity migration",
    "service",
    "modernize",
  ),
  build: route("/build", "Build", "stage", "capabilities"),
  sanity: route(
    "/build/sanity-cms",
    "Sanity CMS development",
    "service",
    "build",
  ),
  next: route("/build/nextjs", "Next.js development", "service", "build"),
  operate: route("/operate", "Operate & scale", "stage", "capabilities"),
  insights: route("/insights", "Insights", "listing", "home"),
  about: route("/about", "About", "about", "home"),
  contact: route("/contact", "Contact", "contact", "home"),
  work: route("/work", "Work", "work", "home"),
  readiness: route(
    "/advisory/cms-readiness",
    "CMS readiness",
    "service",
    "advisory",
    true,
  ),
  calculator: route(
    "/advisory/aem-sanity-cost-calculator",
    "Migration cost calculator",
    "service",
    "advisory",
    true,
  ),
  salesforce: route(
    "/modernize/salesforce-experience-cloud",
    "Salesforce Experience Cloud",
    "service",
    "modernize",
    true,
  ),
  support: route(
    "/operate/sanity-support",
    "Sanity support",
    "service",
    "operate",
    true,
  ),
};
export type Key = keyof typeof routes;
export const keys = Object.keys(routes) as Key[];
export const active = keys.filter((k) => routes[k].indexability);
export const children = (key: Key) =>
  active.filter((k) => routes[k].parent === key);
export function trail(k: Key): Key[] {
  const parent = routes[k].parent as Key | undefined;
  return parent ? [...trail(parent), k] : [k];
}
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine(
    (s) =>
      !keys.some((k) => routes[k].path.split("/").pop() === s) &&
      s !== "showcase",
  );
export function resolve(path: string) {
  const key = active.find((k) => routes[k].path === path);
  if (key) return { key };
  const article = path.match(/^\/insights\/([^/]+)$/)?.[1];
  if (article && slug.safeParse(article).success)
    return { key: "insights" as const, article };
}
export function href(link: {
  routeKey?: Key;
  slug?: string;
  external?: string;
}) {
  if (link.routeKey && active.includes(link.routeKey))
    return routes[link.routeKey].path;
  if (slug.safeParse(link.slug).success) return "/insights/" + link.slug;
  if (
    link.external &&
    /^https?:\/\//i.test(link.external) &&
    URL.canParse(link.external)
  )
    return link.external;
}
const str = z.string().trim().min(1),
  key = z.enum(active as [Key, ...Key[]]);
const block = z
  .object({
    _key: str,
    _type: z.enum([
      "block",
      "codeBlock",
      "quote",
      "callout",
      "figure",
      "comparison",
    ]),
    style: z.string().optional(),
    children: z.array(z.object({ text: z.string() }).passthrough()).optional(),
  })
  .passthrough();
const seo = z
  .object({
    title: str.nullish(),
    description: str.nullish(),
    canonical: z.url({ protocol: /^https$/ }).nullish(),
    noindex: z.boolean().optional(),
    image: z.url().nullish(),
  })
  .optional();
const base = z.object({ title: str, summary: str, seo });
const section = z.object({ _key: str, title: str });
const sectionSchema = z.discriminatedUnion("_type", [
  section.extend({ _type: z.literal("hero"), summary: str }),
  section.extend({ _type: z.literal("serviceGrid"), services: z.array(key) }),
  section.extend({
    _type: z.literal("questions"),
    items: z.array(z.object({ question: str, answer: str })),
  }),
  section.extend({
    _type: z.literal("action"),
    label: str,
    destination: z.object({
      external: str.nullish(),
      routeKey: key.nullish(),
      slug: slug.nullish(),
    }),
  }),
  section.extend({ _type: z.literal("readingList"), articles: z.array(slug) }),
  section.extend({
    _type: z.literal("textFigure"),
    text: str,
    src: z.url().startsWith("https://cdn.sanity.io/"),
    alt: str,
    caption: str,
    width: z.number(),
    height: z.number(),
  }),
]);
export type Section = z.infer<typeof sectionSchema>;
export const page = base.extend({
  sections: z.array(sectionSchema).optional(),
  routeKey: key,
  method: z.array(str),
  faq: z.array(z.object({ question: str, answer: str })),
  cta: str,
  comparison: z.array(z.object({ item: str, detail: str })),
  body: z.array(block).default([]),
  related: z.array(key).default([]),
});
export const article = base.extend({
  slug,
  coverTitle: str,
  topics: z.array(str).min(1),
  author: str,
  date: str.nullish(),
  updated: str.nullish(),
  body: z.array(block).min(1),
  services: z.array(key),
  related: z.array(slug).default([]),
  cover: z.object({ src: z.url(), alt: str }).nullish(),
});
export type Page = z.infer<typeof page>;
export type Article = z.infer<typeof article>;
export type Block = Article["body"][number];
export const data = z
  .object({
    pages: z.array(page),
    articles: z.array(article),
    settings: z.object({
      name: str,
      cta: str,
      nav: z.array(key),
      footer: z.array(key),
    }),
  })
  .refine(
    (d) =>
      new Set(d.pages.map((p) => p.routeKey)).size === d.pages.length &&
      new Set(d.articles.map((a) => a.slug)).size === d.articles.length,
    "Duplicate route",
  );
export type Data = z.infer<typeof data>;

// The caller must supply a published snapshot and an explicit allowlist.
// Neither review app supplies a release configuration.
export function sitemapEntries(release?: {
  origin: string;
  published: Data;
  approvedArticles: string[];
}) {
  if (!release) return [];
  const { origin, published, approvedArticles } = release;
  if (new URL(origin).protocol !== "https:")
    throw Error("An HTTPS site origin is required");
  const pages = published.pages
    .filter((p) => active.includes(p.routeKey) && !p.seo?.noindex)
    .map((p) => routes[p.routeKey].path);
  const guides = published.articles
    .filter(
      (a) =>
        a.date &&
        approvedArticles.includes(a.slug) &&
        slug.safeParse(a.slug).success &&
        !a.seo?.noindex,
    )
    .map((a) => "/insights/" + a.slug);
  return [...new Set([...pages, ...guides])].map((path) => ({
    url: new URL(path, origin).href,
  }));
}
export * from "./policy";
