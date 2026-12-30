import "server-only";
import { createClient } from "@sanity/client";
import { data, type Data } from "./index";
import { siteQuery } from "./query";
export async function load(fixtures: Data) {
  const {
    CONTENT_MODE: mode,
    SANITY_PROJECT_ID: projectId,
    SANITY_DATASET: dataset,
    SANITY_READ_TOKEN: token,
  } = process.env;
  if (!mode || mode === "fixture") return fixtures;
  if (mode !== "published" || !projectId || dataset !== "review" || !token)
    throw Error(
      "Expected published mode, a dedicated project, review dataset and server read token",
    );
  const client = createClient({
    projectId,
    dataset,
    token,
    useCdn: false,
    apiVersion: "2025-02-19",
    perspective: "published",
  });
  return data.parse(await client.fetch(siteQuery));
}
