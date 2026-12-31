import { previewText } from "@fd/sanity-schema";
import type { UserViewComponent } from "sanity/structure";
export const Preview: UserViewComponent = ({ document }) => {
  const d = document.displayed as Parameters<typeof previewText>[0] & {
    approved?: boolean;
    seo?: { noindex?: boolean; social?: { alt?: string } };
    author?: unknown;
    date?: string;
    _type: string;
  };
  if (!d) return null;
  const { title, description, path } = previewText(d);
  const reasons = [
    !d.approved && "Awaiting editorial approval",
    !document.published && "Unpublished",
    document.draft && "Unsaved to the published version",
    !path && "Missing or disabled path",
    d.seo?.noindex && "Search excluded",
    (!d.title || !d.summary) && "Missing title or summary",
    d._type === "article" && (!d.author || !d.date) && "Missing byline or date",
  ].filter(Boolean);
  return (
    <section style={{ padding: 24, maxWidth: 620, overflowWrap: "anywhere" }}>
      <h2>Search preview</h2>
      <small>{path || "Path unavailable"}</small>
      <h3>{title}</h3>
      <p>{description}</p>
      <h2>Social card</h2>
      <div style={{ padding: 16, border: "1px solid currentColor" }}>
        <p>{d.seo?.social?.alt || "Check cover or site image fallback"}</p>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <h2>Local checks</h2>
      <p>{reasons.join(" · ") || "Ready for site checks"}</p>
      <p>
        Illustration only. Deployment rules still apply. Search engines may
        rewrite snippets. Check indexing in Search Console.
      </p>
    </section>
  );
};
