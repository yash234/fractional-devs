import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tools",
  testMatch: "**/*.spec.ts",
  workers: 2,
  fullyParallel: true,
  timeout: 90000,
  use: { launchOptions: { executablePath: process.env.CHROMIUM } },
  webServer: ["framework", "volt"].map((name, i) => ({
    command:
      "pnpm --dir apps/" +
      name +
      " exec next start -H 127.0.0.1 -p " +
      (3000 + i),
    url: "http://127.0.0.1:" + (3000 + i),
    reuseExistingServer: false,
  })),
});
