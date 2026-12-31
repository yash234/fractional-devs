import { resolve, routes } from "@fd/content";
type Interaction =
  | { event: "cta_click"; placement: "nav" | "footer" | "body" }
  | { event: "form_start" }
  | { event: "form_error"; category: "validation" | "rejected" }
  | { event: "article_engaged" }
  | { event: "generate_lead"; accepted: boolean; receipt: string };
export function tracker(send: (payload: Record<string, string>) => void) {
  let current = "",
    key = "",
    allowed = false;
  const receipts = new Set<string>();
  return {
    consent(value: boolean) {
      allowed = value;
      if (!value) current = key = "";
    },
    visit(canonical: string) {
      if (!allowed || canonical === current) return;
      const url = new URL(canonical);
      const route = resolve(url.pathname);
      if (
        !route ||
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.hash ||
        (url.search &&
          !(
            url.pathname === "/insights" && /^\?page=[1-9]\d*$/.test(url.search)
          ))
      )
        return;
      const page_type = route.article ? "article" : routes[route.key].template;
      key = route.article ? "article" : route.key;
      send({
        event: "page_view",
        route_key: key,
        page_type,
        page_location: canonical,
        page_title: route.article ? "Insight" : routes[route.key].label,
        page_referrer: current,
      });
      current = canonical;
    },
    event(input: Interaction) {
      if (!allowed || !current) return;
      const common = { event: input.event, route_key: key };
      switch (input.event) {
        case "generate_lead":
          if (!input.accepted || !input.receipt || receipts.has(input.receipt))
            return;
          receipts.add(input.receipt);
          send({ ...common, form_id: "inquiry" });
          break;
        case "form_start":
          send({ ...common, form_id: "inquiry" });
          break;
        case "form_error":
          send({
            ...common,
            form_id: "inquiry",
            error_category: input.category,
          });
          break;
        case "cta_click":
          send({
            ...common,
            cta_placement: input.placement,
            cta_type: "contact",
          });
          break;
        case "article_engaged":
          if (key === "article")
            send({ ...common, engagement_method: "60s_visible_half_read" });
          break;
      }
    },
  };
}
