import "server-only";
import { createClient } from "@sanity/client";
import { sitemapEntries, data, type Data } from "./index";
import { siteQuery, sitemapQuery } from "./query";
function publishedClient() {
  const mode = process.env.CONTENT_MODE;
  if (mode === "fixture" || (!mode && !process.env.SANITY_PROJECT_ID)) return;
  if (mode && mode !== "published" && mode !== "review")
    throw Error("CONTENT_MODE must be fixture, review or published");
  if (mode === "published" && !process.env.SANITY_DATASET)
    throw Error("Select a published dataset explicitly");
  return createClient({
    projectId: process.env.SANITY_PROJECT_ID,
    dataset: process.env.SANITY_DATASET || "review",
    stega: false,
    useCdn: false,
    apiVersion: "2025-02-19",
    perspective: "published",
  });
}
export async function publishedSitemap(origin: string) {
  const client = publishedClient();
  if (!client) return [];
  return sitemapEntries(
    origin,
    await client.fetch(sitemapQuery, {}, { stega: false }),
  );
}
export async function load(fixtures: Data) {
  const client = publishedClient();
  if (!client) return fixtures;
  const result = await client.fetch(siteQuery, {}, { stega: false });
  if (
    process.env.CONTENT_MODE === "review" &&
    !result.settings &&
    !result.pages.length &&
    !result.articles.length
  )
    return fixtures;
  return data.parse({
    ...result,
    settings: result.settings ?? {
      name: "Fractional Devs",
      cta: "Contact",
      nav: [],
      footer: [],
    },
  });
}
