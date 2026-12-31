import { PortableText, type PortableTextComponents } from "@portabletext/react";
import {
  responsive,
  pageSize,
  href,
  routes,
  type Article,
  type Block,
} from "@fd/content";
import { Table, Code } from "@fd/ui";
const anchor = (b: { _key?: string }) => "heading-" + b._key;
const components: PortableTextComponents = {
  block: Object.fromEntries(
    (["h2", "h3", "h4", "h5", "h6"] as const).map((Tag) => [
      Tag,
      ({
        value,
        children,
      }: {
        value: { _key?: string };
        children?: React.ReactNode;
      }) => <Tag id={anchor(value)}>{children}</Tag>,
    ]),
  ),
  marks: {
    link: ({ value, children }) => {
      const url = value && href(value);
      return url ? <a href={url}>{children}</a> : <>{children}</>;
    },
  },
  types: {
    codeBlock: ({ value }) => <Code value={value.code} />,
    quote: ({ value }) => (
      <blockquote>
        {value.text}
        <footer className="mt-3 label">{value.attribution}</footer>
      </blockquote>
    ),
    callout: ({ value }) => (
      <aside className="panel bg-surface">
        <strong>{value.title}</strong>
        <p>{value.text}</p>
      </aside>
    ),
    comparison: ({ value }) => (
      <Table
        columns={value.columns}
        rows={value.rows.map((r: { cells: string[] }) => r.cells)}
      />
    ),
    figure: ({ value }) => (
      <figure>
        {value.diagram ? (
          <div
            role="img"
            aria-label={value.alt}
            className="text-center p-6 bg-surface"
          >
            <div className="flex justify-around">
              <b>Guide A</b>
              <b>Guide B</b>
            </div>
            <div className="text-3xl my-3">↘　　 ↙</div>
            <strong className="panel inline-block bg-paper">Author</strong>
          </div>
        ) : (
          value.src?.startsWith("https://cdn.sanity.io/") &&
          (value.decorative || value.alt) && (
            <img
              width={value.width}
              height={value.height}
              {...responsive(value.src)}
              alt={value.alt}
            />
          )
        )}
        <figcaption className="mt-4">{value.caption}</figcaption>
      </figure>
    ),
  },
};
export function Rich({ body }: { body: Block[] }) {
  return (
    <div className="prose">
      <PortableText value={body} components={components} />
    </div>
  );
}
const path = (a: Article) => "/insights/" + a.slug;
export function Cards({ items }: { items: Article[] }) {
  return (
    <div className="grid3">
      {items.map((a) => (
        <article className="panel bg-surface stack" key={a.slug}>
          {a.cover ? (
            <img
              {...responsive(a.cover.src)}
              width={960}
              height={540}
              alt={a.cover.alt}
              className="aspect-video object-cover w-full"
            />
          ) : (
            <div className="cover">
              <div className="text-3xl font-bold tracking-tight max-w-[12ch]">
                {a.coverTitle}
              </div>
            </div>
          )}
          <div className="label text-muted">{a.topics.join(" / ")}</div>
          <h3>
            <a className="text-ink" href={path(a)}>
              {a.title}
            </a>
          </h3>
          <p>{a.summary}</p>
        </article>
      ))}
    </div>
  );
}
export type Filters = Record<string, string | string[] | undefined>;
export function Listing({
  items,
  query,
}: {
  items: Article[];
  query: Filters;
}) {
  const topics = ["All topics", ...new Set(items.flatMap((a) => a.topics))];
  const topic = topics.find((t) => t === query.topic) ?? topics[0];
  const filtered = items.filter(
    (a) => topic === topics[0] || a.topics.includes(topic),
  );
  const pages = Math.ceil(filtered.length / pageSize);
  const page =
    typeof query.page === "string" &&
    /^[1-9]\d*$/.test(query.page) &&
    Number(query.page) <= pages
      ? Number(query.page)
      : 1;
  function url(t: string, n = 1) {
    const args = new URLSearchParams();
    if (t !== topics[0]) args.set("topic", t);
    if (n > 1) args.set("page", String(n));
    return "/insights" + (args.size ? "?" + args : "");
  }
  return (
    <section className="stack">
      <nav aria-label="Topics" className="flex flex-wrap gap-2">
        {topics.map((t) => (
          <a
            className="btn filter"
            key={t}
            aria-current={topic === t ? "true" : undefined}
            href={url(t)}
          >
            {t}
          </a>
        ))}
      </nav>
      {filtered.length ? (
        <Cards items={filtered.slice((page - 1) * pageSize, page * pageSize)} />
      ) : (
        <p>No guides available.</p>
      )}
      {pages > 1 && (
        <nav className="flex gap-2" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => (
            <a
              className="btn filter"
              aria-current={page === i + 1 ? "page" : undefined}
              href={url(topic, i + 1)}
              key={i}
            >
              {i + 1}
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}
export function Reading({ a, items }: { a: Article; items: Article[] }) {
  const related = items.filter(
    (b) =>
      b.slug !== a.slug && (!a.related.length || a.related.includes(b.slug)),
  );
  return (
    <article>
      <div className="panel stack">
        <p className="label">{a.topics.join(" / ")}</p>
        <h1>{a.title}</h1>
        <p className="lead">{a.summary}</p>
        <small>
          {a.author}{" "}
          {a.date && <time dateTime={a.date}>{a.date.slice(0, 10)}</time>}
          {a.updated && (
            <>
              {" "}
              · Updated{" "}
              <time dateTime={a.updated}>{a.updated.slice(0, 10)}</time>
            </>
          )}
        </small>
      </div>
      <div className="reading mt-6">
        <div className="panel min-w-0">
          <Rich body={a.body} />
        </div>
        <aside className="stack">
          <nav aria-label="On this page" className="panel stack">
            <strong>On this page</strong>
            {a.body
              .filter((b) => ["h2", "h3"].includes(b.style ?? ""))
              .map((b) => (
                <a className="block" href={"#" + anchor(b)} key={b._key}>
                  {b.children?.map((c) => c.text).join("")}
                </a>
              ))}
          </nav>
          <div className="panel stack bg-surface">
            <h2 className="text-xl">Related services</h2>
            {a.services.map((k) => (
              <a className="block" key={k} href={routes[k].path}>
                {routes[k].label} ↗
              </a>
            ))}
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-12 stack">
          <h2>Related reading</h2>
          <Cards items={related.slice(0, 3)} />
        </section>
      )}
    </article>
  );
}
