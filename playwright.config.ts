import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tools",
  testMatch: "**/*.spec.ts",
  workers: 2,
  fullyParallel: true,
  timeout: 90000,
  use: { launchOptions: { executablePath: process.env.CHROMIUM } },
  webServer: ["framework", "volt"].map((name, i) => ({
    env: {
      CONTENT_MODE: "fixture",
      SITE_ORIGIN: "https://" + name + ".example.com",
      ANALYTICS_ENABLED: "true",
      NEXT_PUBLIC_GTM_ID: "GTM-TEST123",
    },
    command:
      "pnpm --dir apps/" +
      name +
      " exec next start -H 127.0.0.1 -p " +
      (3000 + i),
    url: "http://127.0.0.1:" + (3000 + i),
    reuseExistingServer: false,
  })),
});
