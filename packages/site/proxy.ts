import { NextResponse, type NextRequest } from "next/server";
import { type Brand, release, originOf, redirects } from "@fd/content";
export function routeRequest(request: NextRequest, brand: Brand) {
  const host = request.headers.get("host")?.toLowerCase() ?? "";
  const draft = request.cookies.has("__prerender_bypass");
  const origin = originOf(process.env.SITE_ORIGIN);
  const launch = release(process.env, brand, host, draft);
  const url = request.nextUrl;
  const alias =
    origin &&
    host !== new URL(origin).host &&
    process.env.SITE_ALIASES?.split(",").includes(host) &&
    originOf("https://" + host) &&
    release(process.env, brand, new URL(origin).host, draft);
  const move = redirects.get(url.pathname);
  if (
    origin &&
    (alias || launch) &&
    (alias || move || request.headers.get("x-forwarded-proto") === "http")
  ) {
    const dest = new URL(origin);
    dest.pathname = move?.to ?? url.pathname;
    dest.search = url.search;
    return NextResponse.redirect(dest, move?.temporary ? 307 : 308);
  }
  const response = NextResponse.next();
  if (!launch) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
