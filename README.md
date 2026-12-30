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
