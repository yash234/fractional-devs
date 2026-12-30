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

To read published data, set SANITY_PROJECT_ID for each frontend and set CONTENT_MODE to published. The dataset must contain the required settings and pages. The default fixture mode needs no credentials.

## Review previews

Git pushes to main trigger production builds. Other branches trigger Vercel preview builds for apps/framework, apps/volt and apps/studio. The two web projects accept CONTENT_MODE=review to read published content and use fixtures until site settings are published. Studio uses a standalone static build with client-side routing. Use the exact trusted Studio preview origin for credentialed CORS.
