# Fractional Devs

Framework and Volt are two Next.js sites in one Nx workspace. They share a route registry, content model, UI primitives and Portable Text components. The standalone Studio lives in apps/studio.

## Local development

Use Node 24.24.0 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm nx run-many -t dev -p framework volt --parallel=2
```

Open [Framework](http://127.0.0.1:3000) or [Volt](http://127.0.0.1:3001). Visit /showcase for the design system and /insights for technical guides. Both sites use local fixtures by default.

## Checks

Stop dev servers before running browser tests.

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium --only-shell
pnpm smoke
```

## Optional CMS integration

Set SANITY_STUDIO_PROJECT_ID in the shell to a dedicated Sanity project with a public dataset named review. Run `pnpm --dir apps/studio run cms:setup --check` to check configuration and validate the schema. Run `pnpm cms:setup` to deploy the schema and `pnpm nx dev studio` to start Studio locally.

To read published data, set SANITY_PROJECT_ID and SANITY_DATASET for each frontend and set CONTENT_MODE to published. The dataset must contain the required settings and pages. The default fixture mode needs no credentials.

## Review previews

Git pushes to main trigger production builds. Other branches trigger Vercel preview builds for apps/framework, apps/volt and apps/studio. The two web projects accept CONTENT_MODE=review to read published content and use fixtures until site settings are published. Studio uses a standalone static build with client-side routing. Use the exact trusted Studio preview origin for credentialed CORS.

## Search and publication

Use `...withSeo([title, summary, ...otherFields])` inside a Sanity document definition. Import the helper from `@fd/sanity-schema`. It adds a shared SEO tab, optional snippet and social overrides, a search exclusion and a separate approval switch. New document types still need a registered route, projection, renderer, preview registration and tests. Approval in Studio never makes a private record public by itself. Conversely, publishing to a public dataset makes the record readable regardless of site settings.

1. Confirm approval for copy, author, images, profiles and any supporting evidence. Check the preview, heading order, informative alt text, meaningful dates, related links and unique descriptions. Confirm each active route has a complete approved document. Test the three guides with their related capabilities. Keep proof-dependent content on hold.
2. Run `pnpm check`, `pnpm build` and `pnpm smoke` with Chromium installed. After schema edits, validate, extract and regenerate types from the Studio directory. Verify a protected published snapshot by changing a guide, renaming its slug, then withdrawing it. Confirm changes in listing, detail, metadata and sitemap on the next request. Dynamic reads use the published perspective and bypass the Sanity CDN. No webhook secret is needed. Log failures without raw records.
3. Review known replacements in `redirectMap` in Git, including reasons and approved destination paths. Check one-hop responses, retained campaign parameters and 404s. Crawl both designs at phone and desktop widths. Compare three-run Lighthouse medians per template under the same conditions. Investigate repeated regressions exceeding 10% in JS bytes or LCP, and CLS over 0.1. Lab scores cannot establish field INP.
4. Only after owner approval, select one production app with `PRIMARY_BRAND`, exact HTTPS `SITE_ORIGIN` without a trailing slash, optional comma-separated equivalent hostnames in `SITE_ALIASES`, `CONTENT_MODE=published`, explicit `SANITY_PROJECT_ID` and `SANITY_DATASET`. Confirm hosting eligibility. Enable `SEO_INDEXING_ENABLED=true` only at launch. Test the public HTTP status, robots header and meta, canonical, social preview, structured data and sitemap against the chosen host. Verify other aliases remain closed or redirect as intended.
5. For rollback, disable analytics and indexing, redeploy or restore the previous verified deployment, and repeat the HTTP checks. Search removals depend on recrawling.

## Measurement handoff

The owner controls [Analytics](https://analytics.google.com/), [Tag Manager](https://tagmanager.google.com/) and [Search Console](https://search.google.com/search-console/). Review existing accounts, privacy copy, retention, deletion, access and consent requirements before activation.

- Use one GA4 web stream and one GTM container. Configure a Google tag with automatic page views disabled. Disable history, form and other duplicate enhanced measurement. Keep advertising and user-provided data off. Map the explicit page_view, cta_click, form_start, form_error and article_engaged events. Use only sanitized location, title and referrer values from the event data, never raw URLs, form inputs or click text. Audit tag defaults for data leakage.
- Test with a separate property in an isolated environment. Verify no Google requests before opt-in or after rejection. Test opt-in, reload, navigation, back, withdrawal and resumed sessions in network tools and DebugView. Verify one view per eligible navigation. Only enable `ANALYTICS_ENABLED=true` and `NEXT_PUBLIC_GTM_ID` with an approved version of the container and consent flow. Redeploy when changing build-time variables.
- The inquiry form validates locally. Connect the receipt adapter only to validated server acceptance from a spam-protected handler. Enforce idempotency there and reconcile accepted receipts with CRM totals. Never pass receipt IDs to GTM. Mark generate_lead as a key event only after checking successful, duplicate and failed submissions.
- After DNS approval, verify an owner-controlled domain property by TXT record. Link the matching GA4 stream. Submit only the canonical sitemap after launch. Inspect home, capabilities, a service, a guide and contact. Check coverage and selected canonicals within 72 hours, then review weekly.
- Report by landing page and intent group. At 30 days baseline impressions, clicks, CTR, engagement and accepted leads. At 60 days review nonbrand queries, missing links, conversion gaps and field performance. At 90 days compare qualified opportunities and choose editorial priorities. Keep personal data out of reports.
