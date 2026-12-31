import { NextResponse, type NextRequest } from "next/server";
import {
  type Brand,
  canonicalOrigin,
  siteOrigin,
  originOf,
  redirects,
} from "@fd/content";
export function routeRequest(request: NextRequest, brand: Brand) {
  const host = request.headers.get("host")?.toLowerCase() ?? "";
  const draft = request.cookies.has("__prerender_bypass");
  const origin = siteOrigin(process.env, brand);
  const canonical = canonicalOrigin(process.env, brand, host, draft);
  const url = request.nextUrl;
  const alias =
    origin &&
    host !== new URL(origin).host &&
    process.env.SITE_ALIASES?.split(",").includes(host) &&
    originOf("https://" + host) &&
    !draft;
  const move = redirects.get(url.pathname);
  if (
    origin &&
    (alias || canonical) &&
    (alias || move || request.headers.get("x-forwarded-proto") === "http")
  ) {
    const dest = new URL(origin);
    dest.pathname = move?.to ?? url.pathname;
    dest.search = url.search;
    return NextResponse.redirect(dest, move?.temporary ? 307 : 308);
  }
  const response = NextResponse.next();
  if (!canonical || process.env.CONTENT_MODE === "fixture")
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
