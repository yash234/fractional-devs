import { headers, draftMode } from "next/headers";
import { cache } from "react";
import type { Metadata } from "next";
import { fixtures } from "@fd/fixtures";
import { load, publishedSitemap } from "@fd/content/server";
import {
  type Brand,
  type Article,
  type Data,
  type Page,
  canonicalOrigin,
  siteOrigin,
  socialImage,
  snippet,
  clean,
} from "@fd/content";
export const site = cache(() => load(fixtures));
export const requestOrigin = cache(async (brand: Brand) =>
  canonicalOrigin(
    process.env,
    brand,
    (await headers()).get("host") ?? "",
    (await draftMode()).isEnabled,
  ),
);
export async function robotsFor(brand: Brand) {
  const origin = await requestOrigin(brand);
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin ? origin + "/sitemap.xml" : undefined,
  };
}
export async function sitemapFor(brand: Brand) {
  const origin = siteOrigin(process.env, brand);
  if (!origin) throw Error("Invalid sitemap origin");
  return publishedSitemap(origin);
}
export function pageMeta(
  doc: Page | Article,
  settings: Data["settings"],
  number: number,
  canonical?: string,
): Metadata {
  const { title, description } = snippet(doc, settings.name, number);
  const image = socialImage(doc, settings);
  const share = { title, description, images: image ? [image] : undefined };
  const article = "slug" in doc;
  return {
    title,
    description,
    metadataBase: canonical ? new URL(new URL(canonical).origin) : null,
    robots: { index: !!canonical, follow: !!canonical },
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      ...share,
      siteName: clean(settings.name),
      url: canonical,
      locale: settings.locale ?? "en_US",
      ...(article
        ? {
            type: "article",
            publishedTime: doc.date ?? undefined,
            modifiedTime: doc.updated ?? undefined,
            authors: [clean(doc.author)],
          }
        : { type: "website" }),
    },
    twitter: { ...share, card: image ? "summary_large_image" : "summary" },
  };
}
