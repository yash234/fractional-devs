import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { active, keys, routes } from "../packages/content";
import { fixtures } from "../packages/fixtures";
for (const port of [3000, 3001])
  for (const width of [1440, 390, 820]) {
    test(port + " at " + width, async ({ page, request }, info) => {
      const base = "http://127.0.0.1:" + port;
      await page.setViewportSize({ width, height: 950 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const path of [
        ...active.map((k) => routes[k].path),
        ...fixtures.articles.map((a) => "/insights/" + a.slug),
        "/work",
        "/showcase",
      ]) {
        const res = await page.goto(base + path);
        expect(res?.status(), path).toBe(200);
        await page.evaluate(() => document.fonts.ready);
        if (path === "/" || path === "/insights/aem-to-sanity-checklist")
          await page.screenshot({
            path: info.outputPath(path === "/" ? "home.png" : "guide.png"),
            fullPage: true,
          });
        expect.soft(await page.locator("h1").count(), path).toBe(1);
        expect
          .soft(
            await page.evaluate(() => document.documentElement.scrollWidth),
            path,
          )
          .toBeLessThanOrEqual(width);
        expect(
          await page
            .locator("meta[name=robots]")
            .first()
            .getAttribute("content"),
        ).toContain("noindex");
        expect(
          await page
            .locator('header a[href="/work"],footer a[href="/work"]')
            .count(),
        ).toBe(0);
        if (
          width === 1440 &&
          [
            "/",
            "/contact",
            "/insights/aem-to-sanity-checklist",
            "/showcase",
          ].includes(path)
        ) {
          const results = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          expect
            .soft(
              results.violations.map((v) => [
                v.id,
                v.nodes.map((n) => n.target),
              ]),
              path,
            )
            .toEqual([]);
        }
      }
      if (width === 1440)
        for (const path of [
          ...keys
            .filter((k) => routes[k].priority === "P2")
            .map((k) => routes[k].path),
          "/services",
          "/work/nope",
          "/insights/unknown",
        ]) {
          expect
            .soft((await request.get(base + path)).status(), path)
            .toBe(404);
        }
      await page.goto(base);
      if (width < 961)
        await page.getByRole("button", { name: "Menu +" }).click();
      const control = page.getByRole("button", {
        name: "Explore capabilities",
      });
      await control.press("Enter");
      await expect(
        page.locator('#services a[href="/build/nextjs"]'),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(control).toBeFocused();
      if (width < 961) await page.keyboard.press("Escape");
      await page.locator("summary").first().click();
      await expect(page.locator("details[open]")).toHaveCount(1);
      await page.goto(base + "/insights");
      await page.getByRole("link", { name: "2", exact: true }).click();
      await expect(page.locator('main h3 a[href*="maintenance"]')).toHaveCount(
        1,
      );
      await page
        .getByRole("link", { name: "CMS migration", exact: true })
        .first()
        .click();
      await page
        .getByRole("link", {
          name: "A practical AEM to Sanity migration checklist",
        })
        .click();
      await page.locator('a[href^="#heading-"]').first().click();
      await expect(page).toHaveURL(/#heading-/);
      await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"], {
          origin: base,
        });
      await page.goto(base + "/insights/sanity-nextjs-architecture");
      await page.getByText("Copy code").click();
      await expect(page.getByText("Copied", { exact: true })).toBeVisible();
      await page.goto(base + "/contact");
      await page.getByText("Review inquiry").click();
      await expect(page.locator("[aria-invalid=true]")).toHaveCount(3);
      await page.fill("#name", "Test");
      await page.fill("#email", "test@example.com");
      await page.fill("#brief", "Review");
      await page.getByText("Review inquiry").click();
      await expect(page.getByText(/Nothing was sent/)).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
