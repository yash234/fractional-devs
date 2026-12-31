import { Preview } from "./Preview";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "@fd/sanity-schema";
import { target } from "./target";
export default defineConfig({
  ...target,
  title: "Fractional Devs",
  plugins: [
    structureTool({
      defaultDocumentNode: (S, { schemaType }) =>
        ["page", "article", "service"].includes(schemaType)
          ? S.document().views([
              S.view.form(),
              S.view.component(Preview).title("Search & sharing"),
            ])
          : S.document(),
      structure: (S) =>
        S.list()
          .title("Website")
          .items([
            S.listItem()
              .title("SEO & publishing")
              .child(
                S.list()
                  .title("SEO & publishing")
                  .items([
                    ...[
                      ...["advisory", "modernize", "build", "operate"].map(
                        (k) => [
                          k,
                          'routeKey == "' +
                            k +
                            '" || parent->routeKey == "' +
                            k +
                            '"',
                        ],
                      ),
                      [
                        "Published insights",
                        '_type=="article" && !(_id in path("drafts.**"))',
                      ],
                      [
                        "Missing summary, image alt or byline",
                        '!defined(summary) || (defined(seo.social.asset) && !defined(seo.social.alt)) || (_type=="article" && (!defined(author->title) || (defined(cover.asset) && !defined(cover.alt)))) || count(body[_type=="figure" && decorative!=true && !defined(alt)])>0',
                      ],
                      ["Awaiting approval", "approved != true"],
                      ["Excluded from search", "seo.noindex == true"],
                      [
                        "Work & deferred routes (held)",
                        'routeKey in ["work","readiness","calculator","salesforce","support"] || count(sections[_type=="caseTeaser"])>0',
                      ],
                    ].map(([label, filter]) =>
                      S.listItem()
                        .title(label)
                        .child(
                          S.documentList()
                            .title(label)
                            .filter(
                              '_type in ["page","service","article"] && (' +
                                filter +
                                ")",
                            ),
                        ),
                    ),
                    S.listItem()
                      .title("Redirects · review in Git")
                      .child(
                        S.component(
                          () =>
                            "Review permanent replacements in packages/content/policy.ts via pull request.",
                        ).title("Redirects"),
                      ),
                  ]),
              ),
            ...[
              "siteSettings",
              "page",
              "service",
              "article",
              "topic",
              "author",
            ].map((name) => S.documentTypeListItem(name)),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
});
