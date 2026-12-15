import { publishedDownload } from "../../../../../lib/published-plugins";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string; version: string; artifact: string }> },
) {
  return publishedDownload(request, await params);
}
