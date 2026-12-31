import type { NextRequest } from "next/server";
import { routeRequest } from "@fd/site/proxy";
export function proxy(request: NextRequest) {
  return routeRequest(request, "framework");
}
