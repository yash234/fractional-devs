import {
  data,
  type Key,
  type Page,
  type Article,
  type Block,
} from "@fd/content";
function entry(
  routeKey: Key,
  title: string,
  summary: string,
  cta = "Discuss your project",
  method: string[] = [],
  question = "",
  answer = "",
  pairs: string[][] = [],
): Page {
  return {
    routeKey,
    title,
    summary,
    cta,
    method,
    body: [],
    related: [],
    faq: question ? [{ question, answer }] : [],
    comparison: pairs.map(([item, detail]) => ({ item, detail })),
  };
}
export const pages = [
  entry(
    "home",
    "Enterprise website modernization",
    "Senior Sanity and Next.js engineering for teams modernizing complex digital platforms.",
  ),
  entry(
    "capabilities",
    "Engineering capabilities",
    "Choose the decision in front of you. We can assess an existing platform, migrate its content, build a new frontend or join the team that runs it.",
  ),
  entry(
    "advisory",
    "Headless CMS consulting",
    "Choose a platform by testing the editorial work that slows your team down.",
    "Discuss an assessment",
    [
      "Watch an editor take a change from brief to publication. Record each approval, handoff and workaround.",
      "Prototype the hardest workflow against two candidate architectures. Test translation, preview and rollback with the people who use them.",
      "Take a scored decision record, dependency map and phased delivery plan into budget review.",
    ],
    "Do we need to commit to Sanity first?",
    "No. Start with your current CMS as the baseline. Keeping it can be the right outcome if a smaller workflow change removes the bottleneck.",
  ),
  entry(
    "modernize",
    "Enterprise CMS migration",
    "Move a section at a time while preserving search traffic, publishing access and a path back.",
    "Discuss a migration",
    [
      "Inventory indexable pages, assets, redirects and integrations. Give every URL an owner and a destination.",
      "Rehearse content imports on a representative section. Compare metadata, links and rendered pages before switching traffic.",
      "Route the section to the new frontend and monitor errors. Keep the old origin available until rollback checks pass.",
    ],
    "Can editors keep publishing?",
    "Yes, when we can replay changes. Otherwise we agree on a short freeze for the section moving and leave other sections open.",
  ),
  entry(
    "migration",
    "Migrate to Sanity",
    "Turn page-shaped content into reusable documents without losing the relationships editors rely on.",
    "Plan a Sanity migration",
    [
      "Map source records to document types. Separate reusable entities from page-specific copy.",
      "Assign deterministic IDs, import shared assets first and check for unresolved references in each locale.",
      "Have editors preview a complete journey in Studio and sign off on a delta import before cutover.",
    ],
    "What happens to existing IDs?",
    "Keep a source-to-document ledger so repeated imports update the same records and external systems can resolve old identifiers.",
    [
      ["Embedded author", "Reference a shared author document"],
      ["Localized page", "Connect translations with stable identifiers"],
      ["Content fragment", "Reuse a typed object or document"],
    ],
  ),
  entry(
    "aem",
    "AEM to Sanity migration",
    "Replace AEM components and asset dependencies in stages, with a testable mapping for every template.",
    "Scope an AEM migration",
    [
      "Group resource types by actual usage. Inspect dialogs, inherited properties and experience fragments on real pages.",
      "Resolve DAM paths, renditions, rights and alternative text before transforming rich text links.",
      "Compare canonical URLs, hreflang and redirects on both origins. Rehearse reversing one route before changing the next.",
    ],
    "Can we migrate AEM content to Sanity?",
    "Yes. We start with a template family, reconcile its assets and references, then use a repeatable import to migrate the rest.",
    [
      ["AEM dialog", "Studio fields and required rules"],
      ["DAM path", "Asset reference and contextual alt text"],
      ["Dispatcher rule", "Tested rewrite or permanent redirect"],
    ],
  ),
  entry(
    "build",
    "Composable web development",
    "Give editors a flexible publishing system and engineers a frontend they can release independently.",
    "Discuss a platform build",
    [
      "Define the contracts between content, commerce and presentation. Agree on empty states and ownership.",
      "Build a complete route from schema to responsive components. Review it with keyboard users and editors.",
      "Extend the design system with typed variants. Add release checks for performance, accessibility and preview parity.",
    ],
    "Can we keep our design system?",
    "Yes. We map its tokens and component variants to editorial choices, then test long copy, missing media and translated labels.",
  ),
  entry(
    "sanity",
    "Sanity CMS development",
    "Build structured content, custom Studio workflows and visual editing around your publishing team.",
    "Discuss Sanity implementation",
    [
      "Model shared entities, local overrides and references with the editors responsible for each field.",
      "Organize Studio by editorial task. Add validation at the point of entry and give drafts an authenticated preview.",
      "Test downstream queries against schema changes before retiring fields. Document ownership and integration boundaries.",
    ],
    "How do we prevent broken pages?",
    "Validate critical fields in Studio and check representative documents against every consuming frontend before release.",
    [
      ["Shared data", "Reference one source of truth"],
      ["Page-specific copy", "Embed a typed object"],
      ["Draft preview", "Use an authenticated server read"],
    ],
  ),
  entry(
    "next",
    "Next.js development",
    "Choose rendering and cache policies route by route so frequently edited pages stay fresh.",
    "Discuss a Next.js project",
    [
      "Measure the slowest user journey and identify which requests block the first useful render.",
      "Keep data access on the server. Isolate interactive controls and stream slow, independent sections.",
      "Instrument deploys and verify cache invalidation, redirects and fallback behavior under load.",
    ],
    "Does every page need server rendering on request?",
    "No. Stable pages can be cached until publication. Personalized content needs a separate request boundary.",
    [
      ["Marketing page", "Cache by publication event"],
      ["Account view", "Isolate private request data"],
      ["Interactive filter", "Keep state in the URL"],
    ],
  ),
  entry(
    "operate",
    "Fractional engineering team",
    "Add senior delivery capacity for maintenance, platform decisions and the roadmap your team already owns.",
    "Discuss ongoing support",
    [
      "Review release history, recurring incidents and ownership gaps. Agree on a small backlog with measurable acceptance criteria.",
      "Pair on delivery inside your existing repository. Record decisions and keep operating instructions close to the code.",
      "Sanity support includes schema reviews, dependency upgrades and regression checks across consuming sites.",
    ],
    "How do engagements start?",
    "Pick one bounded release and a technical owner. Review the shipped change together before committing to the next cycle.",
  ),
  entry(
    "insights",
    "Insights",
    "Technical guides for teams planning migrations, building with Sanity and running Next.js in production.",
  ),
  entry(
    "about",
    "About Fractional Devs",
    "Yash Bajaj is a California-based frontend and CMS consultant working with teams on Sanity, Next.js and enterprise website modernization.",
    "Discuss your project",
    [
      "We work directly with editors and engineering leads to understand where publishing breaks down.",
      "We deliver small changes in your repository and leave the architectural decisions, tests and release notes with your team.",
    ],
  ),
  entry(
    "contact",
    "Tell us about your project",
    "Describe the platform you have today and what you want to change.",
  ),
];
function text(value: string, style = "normal", listItem?: string): Block {
  return {
    _type: "block",
    _key: "pending",
    style,
    children: [{ _type: "span", text: value, marks: [] }],
    ...(listItem ? { listItem, level: 1 } : {}),
  };
}
function guide(
  slug: string,
  title: string,
  coverTitle: string,
  topics: string[],
  services: Key[],
  summary: string,
  blocks: Block[],
): Article {
  return {
    slug,
    title,
    coverTitle,
    topics,
    services,
    summary,
    author: "Fractional Devs",
    related: [],
    body: blocks.map((b, i) => ({ ...b, _key: "section-" + i })),
  };
}
export const articles = [
  guide(
    "aem-to-sanity-checklist",
    "A practical AEM to Sanity migration checklist",
    "From AEM to Sanity",
    ["CMS migration", "Sanity CMS"],
    ["aem", "migration"],
    "Plan the migration around a complete visitor journey, from the first search result to the final form submission.",
    [
      text("Plan the migration in phases", "h2"),
      text(
        "Choose a slice that includes a landing page, a linked detail page and an asset. Add a translated version if your site has one. A homepage alone rarely exposes the dependencies that make the next batch hard.",
      ),
      text("Map structure and content", "h3"),
      text(
        "Export the source path, resource type and last modified date. Identify inherited values by comparing the rendered page with the stored fields. A missing field can mean “inherit from the parent” in AEM. Preserve that distinction in your mapping.",
      ),
      {
        _type: "comparison",
        _key: "table",
        columns: ["Source", "Acceptance check"],
        rows: [
          {
            cells: [
              "Page path",
              "Old URL reaches the intended page in one hop",
            ],
          },
          {
            cells: [
              "DAM asset",
              "Image resolves with the correct crop and alt text",
            ],
          },
          {
            cells: ["Shared fragment", "One edit updates every intended page"],
          },
        ],
      },
      text("Rehearse the import", "h2"),
      text(
        "Import assets and referenced records before pages.",
        "normal",
        "number",
      ),
      text(
        "Run the import again and compare document counts.",
        "normal",
        "number",
      ),
      text(
        "Change one source record and confirm only its mapped destination changes.",
        "normal",
        "number",
      ),
      {
        _type: "callout",
        _key: "note",
        title: "Migration safeguard",
        text: "Keep the original export and the ID mapping together. A rollback needs both the content and a reliable way to identify it.",
      },
      text("Decide when to switch traffic", "h2"),
      text(
        "Crawl the pilot URLs from outside the preview environment in a controlled staging test. Compare status codes, canonical links and rendered headings. If the form fails or a translated page resolves to the wrong locale, reverse the pilot and fix the mapping before expanding.",
      ),
    ],
  ),
  guide(
    "sanity-nextjs-architecture",
    "How to model content for Next.js",
    "Content modeling",
    ["Sanity CMS", "Next.js"],
    ["sanity", "next"],
    "Separate the information a team owns from the way a page presents it.",
    [
      text("Start with a shared fact", "h2"),
      text(
        "Consider an author biography shown on twenty guides. If a correction belongs everywhere, store the biography once. If an introduction explains why the author wrote one particular guide, keep it on the article.",
      ),
      {
        _type: "figure",
        _key: "figure",
        diagram: true,
        alt: "Two articles reference the same author document",
        caption:
          "Both routes read the same author. Each keeps its own introduction.",
      },
      text("Project only what the card needs", "h3"),
      text(
        "The listing does not need the article body. Give cards an independent cover title so an editor can shorten a headline without changing the page heading.",
      ),
      {
        _type: "codeBlock",
        _key: "sample",
        code: '*[_type == "article" && defined(slug.current)] {\n  title, "cover": coalesce(coverTitle, title),\n  "slug": slug.current, "byline": author->title\n}',
      },
      text("Test a reference change", "h2"),
      text(
        "Change the author in preview. Check a detail page and the listing, then remove the reference from a test fixture. Decide whether the missing byline should block publication or collapse cleanly. Encode that choice in Studio and in the rendering test.",
      ),
      {
        _type: "quote",
        _key: "quote",
        text: "Which pages should change when I correct this field?",
        attribution: "A question for the modeling workshop",
      },
    ],
  ),
  guide(
    "sanity-ongoing-maintenance",
    "A maintenance routine for Sanity teams",
    "Keeping Studio healthy",
    ["Operations", "Sanity CMS"],
    ["operate"],
    "Retire a field safely across multiple frontends and editorial workflows.",
    [
      text("Find every reader", "h2"),
      text(
        "Search for the field in projections, preview selections, validation rules and webhook filters. A second frontend can still depend on a field that disappeared from the main site months ago. Capture a fixture for each reader before changing the schema.",
      ),
      text("Expand before removing", "h3"),
      text(
        "Introduce the replacement as optional. Read the new value first and fall back to the old value. Test an old document, a migrated document and a draft with neither field set.",
      ),
      text("Check the migration", "h2"),
      text(
        "Count records that still depend on the old field. Inspect drafts separately. Re-run the check after the next publishing cycle to catch integrations writing the old shape.",
      ),
      text("Remove the fallback", "h2"),
      text(
        "Once all readers and writers have moved, hide the old input and observe another release. Keep a reversible export before removing stored data. Record the final query and its owner in the release notes.",
      ),
    ],
  ),
];
export const fixtures = data.parse({
  pages,
  articles,
  settings: {
    name: "Fractional Devs",
    cta: "Discuss your project",
    nav: ["capabilities", "insights", "about"],
    footer: ["about", "insights", "contact"],
  },
});
