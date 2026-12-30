import "server-only";
import { createClient } from "@sanity/client";
import { data, type Data } from "./index";
import { siteQuery } from "./query";
export async function load(fixtures: Data) {
  const mode = process.env.CONTENT_MODE;
  if (!mode || mode === "fixture") return fixtures;
  if (mode !== "published")
    throw Error("CONTENT_MODE must be fixture or published");
  const client = createClient({
    projectId: process.env.SANITY_PROJECT_ID,
    dataset: "review",
    useCdn: false,
    apiVersion: "2025-02-19",
    perspective: "published",
  });
  const result = await client.fetch(siteQuery);
  if (!result?.settings)
    throw Error(
      "Fractional Devs review has no published site settings. Use CONTENT_MODE=fixture for local review.",
    );
  return data.parse(result);
}
