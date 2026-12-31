import "server-only";
import { createClient } from "@sanity/client";
import { publication, data, type Data } from "./index";
import { siteQuery } from "./query";
export async function load(fixtures: Data) {
  const mode = process.env.CONTENT_MODE;
  if (!mode || mode === "fixture") return fixtures;
  if (mode !== "published" && mode !== "review")
    throw Error("CONTENT_MODE must be fixture, review or published");
  if (mode === "published" && !process.env.SANITY_DATASET)
    throw Error("Select a published dataset explicitly");
  const client = createClient({
    projectId: process.env.SANITY_PROJECT_ID,
    dataset: mode === "review" ? "review" : process.env.SANITY_DATASET,
    stega: false,
    useCdn: false,
    apiVersion: "2025-02-19",
    perspective: "published",
  });
  const result = await client.fetch(
    siteQuery,
    {},
    { stega: false },
  );
  // In review, keep the examples until the first complete editorial setup.
  // Published mode always fails explicitly on missing settings.
  if (mode === "review" && !result?.settings) return fixtures;
  if (!result?.settings) throw Error("Missing published site settings.");
  const parsed = data.parse(result);
  return mode === "published" ? publication(parsed) : parsed;
}
