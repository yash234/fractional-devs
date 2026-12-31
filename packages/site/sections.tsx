import { responsive, href, type Data, type Section } from "@fd/content";
import { Button } from "@fd/ui";
import { Cards } from "@fd/editorial";
import { Services, FAQ } from "@fd/marketing";
export function SectionView({ item, data }: { item: Section; data: Data }) {
  function content() {
    switch (item._type) {
      case "hero":
        return <p className="lead">{item.summary}</p>;
      case "serviceGrid":
        return <Services pages={data.pages} ids={item.services} />;
      case "questions":
        return <FAQ items={item.items} />;
      case "action": {
        const { routeKey, slug, external } = item.destination;
        const link = href({
          routeKey: routeKey ?? undefined,
          slug: slug ?? undefined,
          external: external ?? undefined,
        });
        return link ? <Button href={link}>{item.label}</Button> : null;
      }
      case "readingList":
        return (
          <Cards
            items={item.articles.flatMap((s) =>
              data.articles.filter((a) => a.slug === s),
            )}
          />
        );
      case "textFigure":
        return (
          <>
            <p>{item.text}</p>
            <figure>
              <img
                {...responsive(item.src)}
                alt={item.alt}
                width={item.width}
                height={item.height}
              />
              <figcaption>{item.caption}</figcaption>
            </figure>
          </>
        );
    }
  }
  return (
    <section className="stack">
      <h2>{item.title}</h2>
      {content()}
    </section>
  );
}
