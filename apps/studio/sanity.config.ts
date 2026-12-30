import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "@fd/sanity-schema";
import { target } from "./target";
export default defineConfig({
  ...target,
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
