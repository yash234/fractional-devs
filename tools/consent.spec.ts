import { test, expect } from "@playwright/test";
for (const [index, brand] of ["framework", "volt"].entries()) {
  test(
    brand + " fixture analytics requires consent",
    async ({ page, request }) => {
      const host = brand + ".example.com";
      const origin = "https://" + host;
      const external: string[] = [];
      // Exercise the real host check without sending any traffic to Google.
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) {
          external.push(url.href);
          return route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: "",
          });
        }
        const response = await request.get(
          "http://127.0.0.1:" + (3000 + index) + url.pathname + url.search,
          { headers: { host, "x-forwarded-proto": "https" } },
        );
        return route.fulfill({ response });
      });
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const settings = button("Analytics settings");
      await page.goto(origin + "/contact?utm_source=example");
      await expect(button("Accept analytics")).toBeVisible();
      await expect(page.locator("meta[name=robots]").first()).toHaveAttribute(
        "content",
        /noindex/,
      );
      await expect(
        page.locator('link[rel=canonical],script[type="application/ld+json"]'),
      ).toHaveCount(0);
      expect(external).toEqual([]);
      await button("Reject analytics").click();
      await expect(settings).toBeVisible();
      await page.reload();
      await expect(settings).toBeVisible();
      expect(external).toEqual([]);
      await settings.click();
      await button("Accept analytics").click();
      await expect
        .poll(() => external)
        .toEqual(["https://www.googletagmanager.com/gtm.js?id=GTM-TEST123"]);
      const views = () =>
        page.evaluate(
          () =>
            (
              window as Window & {
                dataLayer?: { event?: string; page_location?: string }[];
              }
            ).dataLayer
              ?.filter((x) => x.event === "page_view")
              .map((x) => x.page_location) ?? [],
        );
      expect(await views()).toEqual([origin + "/contact"]);
      await settings.click();
      await Promise.all([
        page.waitForEvent("load"),
        button("Reject analytics").click(),
      ]);
      await expect(settings).toBeVisible();
      expect(await views()).toEqual([]);
      expect(external).toHaveLength(1);
    },
  );
}
