import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "@fd/sanity-schema";
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId)
  throw Error("Set SANITY_STUDIO_PROJECT_ID to the dedicated review project");
export default defineConfig({
  projectId,
  dataset: "review",
  title: "Fractional Devs",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Website")
          .items(
            [
              "siteSettings",
              "page",
              "service",
              "article",
              "topic",
              "author",
            ].map((name) => S.documentTypeListItem(name)),
          ),
    }),
  ],
  schema: { types: schemaTypes },
});
