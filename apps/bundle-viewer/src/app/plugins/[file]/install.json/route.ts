import { pluginDocument } from "../../../../lib/published-plugins";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  return pluginDocument((await params).file, "json");
}
