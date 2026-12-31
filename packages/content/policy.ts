import { type Brand, keys, routes, resolve } from "./index";
type Env = Record<string, string | undefined>;
export function originOf(raw?: string) {
  if (
    !raw ||
    !/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(raw)
  )
    return;
  if (
    /\.(vercel\.app|local|localhost|test|invalid|internal)$/.test(raw) ||
    raw === "https://vercel.app"
  )
    return;
  return raw;
}
export function release(env: Env, brand: Brand, host: string, draft = false) {
  const origin = originOf(env.SITE_ORIGIN);
  if (
    !origin ||
    draft ||
    env.VERCEL_ENV !== "production" ||
    env.SEO_INDEXING_ENABLED !== "true" ||
    env.PRIMARY_BRAND !== brand ||
    env.CONTENT_MODE !== "published" ||
    !env.SANITY_PROJECT_ID ||
    !env.SANITY_DATASET ||
    host.toLowerCase() !== new URL(origin).host
  )
    return;
  const gtm = env.NEXT_PUBLIC_GTM_ID;
  return {
    origin,
    gtm:
      env.ANALYTICS_ENABLED === "true" && gtm && /^GTM-[A-Z0-9]+$/.test(gtm)
        ? gtm
        : undefined,
  };
}
type Change = { from: string; to: string; reason: string; temporary?: boolean };
export function redirectMap(entries: Change[], articlePaths: string[] = []) {
  const map = new Map<string, Change>();
  for (const entry of entries) {
    const { from, to, reason } = entry;
    const target = resolve(to);
    if (
      !reason.trim() ||
      !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(from) ||
      from === "/showcase" ||
      keys.some((k) => routes[k].path === from) ||
      articlePaths.includes(from) ||
      map.has(from) ||
      !target ||
      (target.article && !articlePaths.includes(to))
    )
      throw Error("Invalid or conflicting redirect: " + from);
    map.set(from, entry);
  }
  return map;
}
// Add only verified replacements. Review the corresponding slug changes together.
export const redirects = redirectMap([]);
export const clean = (s?: string | null) =>
  (s ?? "")
    .replace(/[\u200b-\u200f\u2060-\u206f\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
export function snippet(
  doc: {
    title?: string;
    summary?: string;
    seo?: { title?: string | null; description?: string | null } | null;
  },
  name: string,
  number = 1,
) {
  const brand = clean(name) || "Fractional Devs";
  let title = clean(doc.seo?.title) || clean(doc.title);
  const suffix = new RegExp(
    "(?:\\s*[|–—-]\\s*" + brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")+$",
    "i",
  );
  title = title.replace(suffix, "").trim();
  if (number > 1) title += " – Page " + number;
  return {
    title:
      title && title.toLowerCase() !== brand.toLowerCase()
        ? title + " | " + brand
        : brand,
    description: clean(doc.seo?.description) || clean(doc.summary),
  };
}
export function headings(body: readonly { style?: string }[]) {
  let level = 1;
  for (const b of body) {
    if (!b.style || b.style === "normal") continue;
    if (!/^h[2-6]$/.test(b.style) || Number(b.style[1]) > level + 1)
      return false;
    level = Number(b.style[1]);
  }
  return true;
}
