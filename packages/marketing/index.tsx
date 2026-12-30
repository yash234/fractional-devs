import { children, routes, type Brand, type Page, type Key } from "@fd/content";
import { Button, Grid, Panel } from "@fd/ui";
export function Hero({
  brand,
  page,
  sample,
}: {
  brand: Brand;
  page: Page;
  sample?: boolean;
}) {
  const Heading = sample ? "div" : "h1";
  const volt = brand === "volt";
  return (
    <section className="hero panel">
      <div className="stack">
        <Heading className="display">
          {volt ? (
            <>
              Modernize.
              <br />
              Keep shipping.
            </>
          ) : (
            <>
              Web architecture,
              <br />
              built to change.
            </>
          )}
        </Heading>
        <p className="lead max-w-[36rem]">{page.summary}</p>
        <Button href={routes.contact.path}>{page.cta}</Button>
      </div>
      {volt ? (
        <div className="signal">
          <strong className="label">Engineering priorities</strong>
          <a href={routes.aem.path}>AEM to Sanity</a>
          <a href={routes.next.path}>Next.js engineering</a>
          <a href={routes.operate.path}>Continuous delivery</a>
        </div>
      ) : (
        <div className="diagram">
          <p className="label">Example platform architecture</p>
          <div>
            {[
              ["Content", "Sanity", "Structured content"],
              ["Experience", "Next.js", "Frontend"],
              ["Delivery", "Vercel", "Deploy & iterate"],
            ].map(([role, name, note]) => (
              <section key={role}>
                <span className="label">{role}</span>
                <strong className="block my-3 text-2xl">{name}</strong>
                <small>{note}</small>
              </section>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
export function Services({
  pages,
  ids = children("capabilities"),
}: {
  pages: Page[];
  ids?: Key[];
}) {
  return (
    <Grid>
      {ids.map((id, i) => {
        const p = pages.find((p) => p.routeKey === id);
        return (
          p && (
            <Panel featured={!i} key={id}>
              <h3>{routes[id].label}</h3>
              <p>{p.summary}</p>
              <div className="flex flex-wrap gap-4 label">
                {[id, ...children(id)].map((k) => (
                  <a key={k} href={routes[k].path}>
                    {k === id ? p.title : routes[k].label} ↗
                  </a>
                ))}
              </div>
            </Panel>
          )
        );
      })}
    </Grid>
  );
}
export function FAQ({ items }: { items: Page["faq"] }) {
  return (
    <div className="stack">
      {items.map((f) => (
        <details key={f.question}>
          <summary>{f.question}</summary>
          <p className="mt-4">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
export function CTA({ label }: { label: string }) {
  return (
    <section className="feature panel stack">
      <h2>Let’s talk about your next platform.</h2>
      <p>
        Get senior engineering input on your CMS, architecture and delivery
        plan.
      </p>
      <Button href={routes.contact.path}>{label}</Button>
    </section>
  );
}
export function Work() {
  return (
    <Panel>
      <h2>Case study template</h2>
      <p>Private review only. Attribution and evidence require approval.</p>
      {[
        "Client and permission",
        "Problem",
        "Approach",
        "Outcome and supporting evidence",
        "Relevant capability",
      ].map((label) => (
        <div key={label} className="border-t pt-3">
          {label}
        </div>
      ))}
    </Panel>
  );
}
