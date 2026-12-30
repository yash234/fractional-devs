import {
  defineField as field,
  defineType as type,
  type ValidationContext,
} from "sanity";
import { active, routes, slug, type Key } from "@fd/content";
const required = (name: string, kind = "string") =>
  field({ name, type: kind, validation: (r) => r.required() });
const title = required("title");
const targets = (...types: string[]) => types.map((type) => ({ type }));
const refs = (name: string, ...types: string[]) =>
  field({
    name,
    type: "array",
    of: [{ type: "reference", to: targets(...types) }],
    validation: (r) => r.unique(),
  });
const strings = (name: string) =>
  field({
    name,
    type: "array",
    of: [{ type: "string" }],
    validation: (r) => r.required().min(1),
  });
const keyList = (service: boolean) =>
  active
    .filter((k) => (routes[k].template === "service") === service)
    .map((value) => ({ value, title: routes[value].path }));
const image = field({
  name: "image",
  type: "image",
  validation: (r) => r.required(),
});
const routeSlug = field({
  name: "slug",
  type: "slug",
  options: { source: "title" },
  validation: (r) =>
    r
      .required()
      .custom(
        (v) =>
          slug.safeParse(v?.current).success ||
          "Use an unreserved lowercase slug",
      ),
});
const seo = field({ name: "seo", type: "seo" });
const link = type({
  name: "link",
  type: "object",
  fields: [
    field({
      name: "internal",
      type: "reference",
      to: targets("page", "service", "article"),
    }),
    field({
      name: "external",
      type: "url",
      validation: (r) => r.uri({ scheme: ["https", "http"] }),
    }),
  ],
  validation: (r) =>
    r.custom(
      (v) => !!v?.internal !== !!v?.external || "Choose one destination",
    ),
});
const body = type({
  name: "portableText",
  type: "array",
  of: [
    {
      type: "block",
      styles: ["normal", "h2", "h3", "h4", "h5", "h6"].map((value) => ({
        value,
        title: value.toUpperCase(),
      })),
      lists: [
        { title: "Bullets", value: "bullet" },
        { title: "Numbers", value: "number" },
      ],
      marks: {
        decorators: ["strong", "em", "code"].map((value) => ({
          value,
          title: value,
        })),
        annotations: [{ type: "link" }],
      },
    },
    { type: "object", name: "codeBlock", fields: [required("code", "text")] },
    {
      type: "object",
      name: "quote",
      fields: [required("text", "text"), required("attribution")],
    },
    {
      type: "object",
      name: "callout",
      fields: [title, required("text", "text")],
    },
    {
      type: "object",
      name: "figure",
      fields: [image, required("alt"), required("caption")],
    },
    {
      type: "object",
      name: "comparison",
      fields: [
        strings("columns"),
        field({
          name: "rows",
          type: "array",
          of: [{ type: "object", fields: [strings("cells")] }],
          validation: (r) => r.required().min(1),
        }),
      ],
    },
  ],
});
async function uniqueRoute(
  value: unknown,
  { document, getClient }: ValidationContext,
) {
  if (!value || !document) return true;
  const id = document._id.replace(/^drafts\./, "");
  const taken = await getClient({ apiVersion: "2025-02-19" })
    .withConfig({ perspective: "raw" })
    .fetch(
      'count(*[_type in ["service","page"] && routeKey==$value && !(_id in $ids)])>0',
      { value, ids: [id, "drafts." + id] },
    );
  return !taken || "This route is already assigned";
}
const sections = field({
  name: "sections",
  type: "array",
  title: "Additional sections",
  of: [
    {
      type: "object",
      name: "hero",
      title: "Intro",
      fields: [title, required("summary", "text")],
    },
    {
      type: "object",
      name: "serviceGrid",
      fields: [title, refs("services", "page", "service")],
    },
    {
      type: "object",
      name: "action",
      fields: [title, required("label"), required("destination", "link")],
    },
    {
      type: "object",
      name: "questions",
      fields: [
        title,
        field({
          name: "items",
          type: "array",
          of: [
            {
              type: "object",
              fields: [required("question"), required("answer", "text")],
            },
          ],
          validation: (r) => r.required().min(1),
        }),
      ],
    },
    {
      type: "object",
      name: "textFigure",
      fields: [
        title,
        required("text", "text"),
        image,
        required("alt"),
        required("caption"),
      ],
    },
    {
      type: "object",
      name: "readingList",
      fields: [title, refs("articles", "article")],
    },
    {
      type: "object",
      name: "caseTeaser",
      title: "Case study (held for approval)",
      fields: [
        title,
        required("attribution"),
        required("problem", "text"),
        required("approach", "text"),
        required("evidence", "text"),
      ],
    },
  ],
});
const pages = ["page", "service"].map((name) =>
  type({
    name,
    type: "document",
    fields: [
      field({
        name: "routeKey",
        type: "string",
        options: { list: keyList(name === "service") },
        validation: (r) => r.required().custom(uniqueRoute),
      }),
      title,
      required("summary", "text"),
      required("cta"),
      ...(name === "service"
        ? [
            field({
              name: "parent",
              type: "reference",
              to: [{ type: "page" }],
              options: {
                filter: ({ document }) => ({
                  filter: "routeKey==$key",
                  params: {
                    key: routes[document.routeKey as Key]?.parent ?? "",
                  },
                }),
              },
              validation: (r) => r.required(),
            }),
          ]
        : []),
      field({ name: "method", type: "array", of: [{ type: "text" }] }),
      field({
        name: "faq",
        type: "array",
        of: [
          {
            type: "object",
            fields: [required("question"), required("answer", "text")],
          },
        ],
      }),
      field({
        name: "comparison",
        type: "array",
        of: [
          { type: "object", fields: [required("item"), required("detail")] },
        ],
      }),
      field({ name: "body", type: "portableText" }),
      refs("related", "service", "page"),
      sections,
      seo,
    ],
  }),
);
export const schemaTypes = [
  link,
  body,
  type({
    name: "seo",
    type: "object",
    fields: [
      field({ name: "title", type: "string" }),
      field({ name: "description", type: "text" }),
      field({ name: "social", type: "image" }),
      field({
        name: "canonical",
        type: "url",
        validation: (r) => r.uri({ scheme: ["https"] }),
      }),
      field({ name: "noindex", type: "boolean" }),
    ],
  }),
  type({
    name: "siteSettings",
    type: "document",
    fields: [
      required("name"),
      required("cta"),
      refs("nav", "page"),
      refs("footer", "page"),
    ],
  }),
  ...pages,
  ...["author", "topic"].map((name) =>
    type({
      name,
      type: "document",
      fields: [title, routeSlug, required("description", "text")],
    }),
  ),
  type({
    name: "article",
    type: "document",
    fields: [
      title,
      routeSlug,
      required("summary", "text"),
      required("coverTitle"),
      field({ name: "cover", type: "image", fields: [required("alt")] }),
      field({
        name: "topics",
        type: "array",
        of: [{ type: "reference", to: [{ type: "topic" }] }],
        validation: (r) => r.required().min(1).unique(),
      }),
      field({
        name: "author",
        type: "reference",
        to: [{ type: "author" }],
        validation: (r) => r.required(),
      }),
      required("date", "datetime"),
      field({ name: "updated", type: "datetime" }),
      required("body", "portableText"),
      refs("services", "service", "page"),
      refs("related", "article"),
      seo,
    ],
  }),
];
