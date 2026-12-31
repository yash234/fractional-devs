import { test, expect } from "@playwright/test";
import { active, routes } from "../packages/content";
import { fixtures } from "../packages/fixtures";
for (const port of [3000, 3001])
  test("server SEO crawl " + port, async ({ browser, request }) => {
    const base = "http://127.0.0.1:" + port;
    const page = await browser.newPage({
      javaScriptEnabled: false,
      userAgent: "Googlebot",
    });
    const paths = [
      ...active.map((k) => routes[k].path),
      ...fixtures.articles.map((a) => "/insights/" + a.slug),
      "/insights?page=2",
    ];
    const titles = new Set<string>();
    for (const path of paths) {
      const res = await page.goto(base + path);
      expect(res?.status(), path).toBe(200);
      expect(res?.headers()["x-robots-tag"]).toContain("noindex");
      await expect(page.locator("head meta[name=robots]")).toHaveAttribute(
        "content",
        /noindex/,
      );
      await expect(
        page.locator("head meta[property='og:title']"),
      ).toHaveAttribute("content", await page.title());
      await expect(page.locator("head meta[name=description]")).toHaveAttribute(
        "content",
        /.+/,
      );
      await expect(
        page.locator(
          "link[rel=canonical],script[src*=googletagmanager],script[type='application/ld+json']",
        ),
      ).toHaveCount(0);
      await expect(page.locator("h1")).toHaveCount(1);
      titles.add(await page.title());
      for (const link of await page
        .locator("a[href]")
        .evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) {
        if (link.startsWith("#"))
          await expect(page.locator(link)).toHaveCount(1);
        else if (link.startsWith("/"))
          expect(paths, path).toContain(link.split("?")[0]);
      }
    }
    expect(titles.size).toBe(paths.length);
    expect(await (await request.get(base + "/robots.txt")).text()).toContain(
      "Allow: /",
    );
    const xml = await (await request.get(base + "/sitemap.xml")).text();
    expect(xml).toContain("</urlset>");
    expect(xml).not.toContain("<loc>");
    expect(
      (
        await request.get(base + "/insights?page=1", { maxRedirects: 0 })
      ).status(),
    ).toBe(308);
    expect((await request.get(base + "/insights?page=999")).status()).toBe(404);
    console.log(port, paths.length, "server-rendered pages checked");
    await page.close();
  });
