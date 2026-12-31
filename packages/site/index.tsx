import { SectionView } from "./sections";
import { site, policy, pageMeta } from "./search";
export { robotsFor, sitemapFor } from "./search";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import {
  routes,
  pageSize,
  resolve,
  trail,
  children,
  type Key,
  type Brand,
  type Data,
} from "@fd/content";

import { fixtures } from "@fd/fixtures";
import { Hero, Services, FAQ, CTA, Work } from "@fd/marketing";
import { Cards, Listing, Reading, Rich, type Filters } from "@fd/editorial";
import { Header, Logo, Inquiry, Panel, Button, Table } from "@fd/ui";
import { Showcase } from "./showcase";
export type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Filters>;
};

const stages = children("capabilities");
function Groups() {
  return (
    <div className="groups">
      {stages.map((id) => (
        <div key={id}>
          <strong>
            <a href={routes[id].path}>{routes[id].label}</a>
          </strong>
          {children(id).map((k) => (
            <a key={k} href={routes[k].path}>
              {routes[k].label}
            </a>
          ))}
        </div>
      ))}
    </div>
  );
}
function Shell({
  brand,
  current,
  data,
  children,
}: {
  brand: Brand;
  current: string;
  data: Data;
  children: React.ReactNode;
}) {
  const logo = <Logo volt={brand === "volt"} />;
  const { settings } = data;
  return (
    <div className="shell">
      <a href="#main" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <Header
        current={current}
        logo={logo}
        home="/"
        links={settings.nav.map((k) => routes[k])}
        menu={<Groups />}
        contact={{ path: "/contact", label: settings.cta }}
      />
      <main id="main">{children}</main>
      <footer className="panel stack bg-surface">
        <div className="flex flex-wrap gap-6 justify-between items-center">
          <a href="/">{logo}</a>
          <Button href="/contact">{settings.cta}</Button>
        </div>
        <nav aria-label="Footer">
          <Groups />
          <div className="mt-6 pt-4 border-t flex flex-wrap gap-6">
            {settings.footer.map((k) => (
              <a key={k} href={routes[k].path}>
                {routes[k].label}
              </a>
            ))}
          </div>
        </nav>
        <small className="block">© {settings.name}</small>
      </footer>
    </div>
  );
}
async function lookup({
  params,
  searchParams,
  brand,
}: Props & { brand: Brand }) {
  const path = "/" + ((await params).path ?? []).join("/");
  const data = await site();
  const r = resolve(path);
  const page = data.pages.find((p) => p.routeKey === r?.key);
  const article = data.articles.find((a) => a.slug === r?.article);
  const query = await searchParams;
  let number = 1,
    filtered = false,
    invalid = false;
  if (path === "/insights") {
    const topic = query.topic;
    filtered = topic !== undefined;
    const count = data.articles.filter(
      (a) =>
        !filtered || (typeof topic === "string" && a.topics.includes(topic)),
    ).length;
    if (filtered && !count) invalid = true;
    if (query.page !== undefined) {
      if (query.page === "1" && !invalid) {
        const args = new URLSearchParams();
        for (const [key, value] of Object.entries(query))
          if (key !== "page" && value)
            for (const item of [value].flat()) args.append(key, item);
        permanentRedirect(path + (args.size ? "?" + args : ""));
      }
      number = Number(query.page);
      invalid ||=
        typeof query.page !== "string" ||
        !/^[1-9]\d*$/.test(query.page) ||
        number > Math.ceil(count / pageSize);
    }
  }
  const missing = !page || !!(r?.article && !article) || invalid;
  const gate = await policy(brand);
  const canonical =
    gate && !missing && !filtered && !(article ?? page)?.seo?.noindex
      ? gate.origin + path + (number > 1 ? "?page=" + number : "")
      : undefined;
  return { data, path, page, article, missing, number, canonical, gate };
}
export async function metadata(props: Props, brand: Brand): Promise<Metadata> {
  const { article, page, data, missing, number, canonical, path } =
    await lookup({ ...props, brand });
  if (missing || !page)
    return {
      title:
        path === "/showcase"
          ? "Components"
          : path === "/work"
            ? "Work review"
            : "Page unavailable",
      robots: { index: false, follow: false },
    };
  return pageMeta(article ?? page, data.settings, number, canonical);
}
function Json({ value }: { value: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export async function Site({
  brand,
  params,
  searchParams,
}: Props & { brand: Brand }) {
  const { article, page, data, path, missing, canonical, gate } = await lookup({
    params,
    brand,
    searchParams,
  });
  if (
    process.env.CONTENT_MODE !== "published" &&
    (path === "/showcase" || path === "/work")
  )
    return (
      <Shell current={path} brand={brand} data={fixtures}>
        <section className="stack">
          {path === "/showcase" ? (
            <Showcase brand={brand} />
          ) : (
            <>
              <h1>Work</h1>
              <Work />
            </>
          )}
        </section>
      </Shell>
    );
  if (missing || !page) notFound();
  const id = page.routeKey,
    r = routes[id],
    home = id === "home";
  const crumbs = trail(id).map(
    (k) => routes[k] as { label: string; path: string },
  );
  if (article) crumbs.push({ path, label: article.title });
  const sub = children(id);
  const related = data.articles.filter(
    (a) => a.services.includes(id) || a.services.some((k) => sub.includes(k)),
  );
  const cards = related.length ? related : data.articles;
  const origin = canonical && gate?.origin;
  return (
    <Shell brand={brand} current={r.path} data={data}>
      {!home && (
        <nav className="crumb" aria-label="Breadcrumb">
          {crumbs.map((c, i) =>
            i === crumbs.length - 1 ? (
              <span key={c.path} aria-current="page">
                {c.label}
              </span>
            ) : (
              <span key={c.path}>
                <a href={c.path}>{c.label}</a> /
              </span>
            ),
          )}
        </nav>
      )}
      {origin && !home && (
        <Json
          value={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.label,
              item: new URL(c.path, origin).href,
            })),
          }}
        />
      )}
      {origin && home && (
        <Json
          value={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: data.settings.name,
            url: origin,
          }}
        />
      )}
      {article ? (
        <>
          {origin && (
            <Json
              value={{
                "@context": "https://schema.org",
                "@type": "Article",
                headline: article.title,
                author: {
                  "@type":
                    article.author === data.settings.name
                      ? "Organization"
                      : "Person",
                  name: article.author,
                },
                datePublished: article.date ?? undefined,
              }}
            />
          )}
          <Reading a={article} items={data.articles} />
        </>
      ) : (
        <>
          {home ? (
            <Hero brand={brand} page={page} />
          ) : (
            <div className="panel stack">
              <h1>{page.title}</h1>
              <p className="lead max-w-3xl">{page.summary}</p>
            </div>
          )}
          {(home || id === "capabilities") && (
            <section className="stack">
              <h2>Engineering services</h2>
              <p>
                Assess your current platform, plan a migration, build a new site
                or bring senior engineers into your team.
              </p>
              <Services pages={data.pages} />
            </section>
          )}
          {home && (
            <section className="stack">
              <h2>Selected expertise</h2>
              <div className="grid2">
                <div className="panel stack bg-surface">
                  <p className="label">Migration planning</p>
                  <h3>
                    <a className="text-ink" href={routes.aem.path}>
                      {routes.aem.label}
                    </a>
                  </h3>
                  <p>{data.pages.find((p) => p.routeKey === "aem")?.summary}</p>
                  <a
                    className="inline-block label"
                    href={routes.migration.path}
                  >
                    Explore Sanity migration ↗
                  </a>
                </div>
                <FAQ
                  items={data.pages
                    .filter(
                      (p) => p.routeKey === "aem" || p.routeKey === "next",
                    )
                    .flatMap((p) => p.faq)}
                />
              </div>
            </section>
          )}
          {page.method.length > 0 && (
            <section className="stack">
              <h2>{id === "about" ? "How we work" : "Delivery approach"}</h2>
              <div className="grid3">
                {page.method.map((m, i) => (
                  <Panel key={m}>
                    <span className="label">0{i + 1}</span>
                    <p>{m}</p>
                  </Panel>
                ))}
              </div>
            </section>
          )}
          {page.body.length > 0 && (
            <section>
              <Rich body={page.body} />
            </section>
          )}
          {page.sections?.map((item) => (
            <SectionView key={item._key} item={item} data={data} />
          ))}
          {page.comparison.length > 0 && (
            <section className="stack">
              <h2>Implementation decisions</h2>
              <Table
                columns={["Starting point", "Implementation"]}
                rows={page.comparison.map((c) => [c.item, c.detail])}
              />
            </section>
          )}
          {id === "insights" && (
            <Listing items={data.articles} query={await searchParams} />
          )}
          {(r.template === "service" ||
            (r.template === "stage" && sub.length > 0) ||
            id === "insights") && (
            <section className="stack">
              <h2>Related capabilities</h2>
              <Services
                pages={data.pages}
                ids={
                  page.related.length
                    ? page.related
                    : id === "insights"
                      ? ["migration", "build"]
                      : sub.length
                        ? sub
                        : [
                            r.parent as Key,
                            ...children(r.parent as Key).filter(
                              (k) => k !== id,
                            ),
                          ]
                }
              />
            </section>
          )}
          {id === "contact" && (
            <section className="max-w-2xl">
              <Inquiry options={stages.map((k) => routes[k].label)} />
            </section>
          )}
          {page.faq.length > 0 && (
            <section className="stack">
              <h2>Frequently asked questions</h2>
              <FAQ items={page.faq} />
            </section>
          )}
          {(home || ["stage", "service"].includes(r.template)) &&
            cards.length > 0 && (
              <section className="stack">
                <h2>Technical insights</h2>
                <Cards items={cards.slice(0, home ? 3 : 2)} />
                <a className="inline-block" href="/insights">
                  Explore all insights ↗
                </a>
              </section>
            )}
        </>
      )}
      {id !== "contact" && <CTA label={page.cta} />}
    </Shell>
  );
}
export function Missing() {
  return (
    <main className="shell stack">
      <h1>Page unavailable</h1>
      <p>This page doesn’t exist or isn’t available for review.</p>
      <Button href="/">Back to home</Button>
    </main>
  );
}
