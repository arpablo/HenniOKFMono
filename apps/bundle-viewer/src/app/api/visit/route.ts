import { type NextRequest, NextResponse } from "next/server";
import { identify, isTrustedOrigin } from "@okfmono/okf-accounts/users";
import { dataDirectory } from "../../../lib/config";
import { ensureInstance } from "../../../lib/instance";
import { FIRST_COOKIE, VISIT_PAGES, VISIT_PATH } from "../../../lib/visit-page";
import { countVisit, isBot } from "../../../lib/visits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/visit: a page of the viewer reports that it was opened. Of the
 * caller only one thing is used, whether someone is signed in, and it is
 * kept as a number per day (`src/lib/visits.ts`).
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  await ensureInstance();
  const origin = request.headers.get("origin");
  if (!origin || !isTrustedOrigin(origin)) return new NextResponse(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { page?: unknown } | null;
  const page = VISIT_PAGES.find((p) => p === body?.page);
  if (!page) return new NextResponse(null, { status: 400 });

  const response = new NextResponse(null, { status: 204 });
  const first = request.cookies.has(FIRST_COOKIE);
  if (first && page === "welcome") {
    response.cookies.set(FIRST_COOKIE, "", { path: VISIT_PATH, maxAge: 0 });
  }
  if (isBot(request.headers.get("user-agent"))) return response;
  const signedIn = (await identify(request.headers)) !== null;
  try {
    countVisit(dataDirectory(), { page, signedIn, first });
  } catch (error) {
    console.error("A visit was not counted:", error);
  }
  return response;
}
