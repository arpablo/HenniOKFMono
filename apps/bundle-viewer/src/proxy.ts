import { type NextRequest, NextResponse } from "next/server";
import {
  WELCOME_COOKIE,
  WELCOME_COOKIE_MAX_AGE,
  WELCOME_COOKIE_VALUE,
  WELCOME_PATH,
} from "./lib/welcome";
import { ADDRESS_HEADER } from "./lib/place-header";
import { FIRST_COOKIE, FIRST_COOKIE_MAX_AGE, VISIT_PATH } from "./lib/visit-page";

/**
 * The first visit. A browser that opens the start page as its first page of
 * this instance is led to the welcome page once; whoever arrives through a
 * link to another page is not interrupted. The answer to the first page
 * request of a browser, whatever the page, carries the cookie that remembers
 * the visit. Other requests (an API call, an image, a request with an API
 * key) are neither led anywhere nor marked. Access stays with the pages and
 * routes themselves: this proxy guards nothing.
 *
 * It also hands every page its own address (`passOn`), which Next.js does
 * not tell the outermost layout.
 */
export function proxy(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname;
  if (process.env.OKF_MODE === "desktop") {
    if (!desktopServes(path)) {
      const nowhere = request.nextUrl.clone();
      nowhere.pathname = "/_desktop-not-served";
      return NextResponse.rewrite(nowhere);
    }
    return passOn(request);
  }
  if (/^\/plugins\/[a-z0-9-]+\.(zip|json|md)$/.test(path)) {
    const destination = request.nextUrl.clone();
    destination.pathname = path.replace("/plugins/", "/api/plugin-files/");
    return NextResponse.rewrite(destination);
  }
  if (path.startsWith("/plugins/") && path.split("/").length > 3) return passOn(request);
  if (!isPageRequest(request) || request.cookies.has(WELCOME_COOKIE)) {
    return passOn(request);
  }
  const led = path === "/";
  const response = led
    ? NextResponse.redirect(new URL(WELCOME_PATH, request.url))
    : passOn(request);
  // Behind a reverse proxy the request arrives as http; the header tells.
  const secure =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  response.cookies.set(WELCOME_COOKIE, WELCOME_COOKIE_VALUE, {
    path: "/",
    maxAge: WELCOME_COOKIE_MAX_AGE,
    sameSite: "lax",
    httpOnly: true,
    secure,
  });
  if (led) {
    // The welcome page then counts as a first visit (`src/lib/visits.ts`).
    response.cookies.set(FIRST_COOKIE, "1", {
      path: VISIT_PATH,
      maxAge: FIRST_COOKIE_MAX_AGE,
      sameSite: "lax",
      httpOnly: true,
      secure,
    });
  }
  return response;
}

/**
 * The pages the desktop application leaves out (`OKF_MODE=desktop`): it shows
 * one bundle to one person, who never signs in. Accounts, comments, the
 * welcome page, the plugins and every setting but the features of the viewer, the
 * rules and the layout of PDFs answer "not found". The pages check their own access as before.
 */
export const DESKTOP_LEFT_OUT = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/account",
  "/users",
  "/comments",
  "/favorites",
  "/welcome",
  "/plugins",
  "/status",
  "/sync",
  "/settings",
];

/** The pages the desktop application keeps among those it leaves out. */
const DESKTOP_KEPT = ["/settings/viewer", "/settings/rules", "/settings/print"];

/** Whether the desktop application serves the page at this path. */
export function desktopServes(path: string): boolean {
  const under = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
  return DESKTOP_KEPT.some(under) || !DESKTOP_LEFT_OUT.some(under);
}

/** Lets a request through with its address, by which `lib/place.ts` finds the layout of a bundle or a folder. */
function passOn(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);
  headers.set(ADDRESS_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

/** A request of a browser for a page: GET or HEAD, for HTML or for the page data of Next.js. */
export function isPageRequest(request: NextRequest): boolean {
  if (!["GET", "HEAD"].includes(request.method)) return false;
  if (request.headers.has("authorization")) return false;
  const h = request.headers;
  return h.has("rsc") || (h.get("accept") ?? "").includes("text/html");
}

export const config = {
  // The built files, the files of `public/`, the API, MCP, the files of the
  // plugins and the texts for agents are never pages.
  matcher: [
    "/((?!_next/|api/|mcp|favicon\\.ico|icons/|fonts/|style\\.js|agents\\.md|install\\.md|llms\\.txt|openapi\\.json).*)",
  ],
};
