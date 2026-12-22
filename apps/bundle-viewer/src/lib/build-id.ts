import fs from "node:fs";
import path from "node:path";

/**
 * What names the build of the application that runs: the id that `next build`
 * writes, another one for every build. Null for the development server,
 * whose code changes while it runs, and when the id cannot be read.
 */
export function buildId(
  env: Record<string, string | undefined> = process.env,
  directory: string = process.cwd(),
): string | null {
  // A development server may find the id of an earlier build here.
  if (env.NODE_ENV !== "production") return null;
  try {
    const file = path.join(/*turbopackIgnore: true*/ directory, ".next", "BUILD_ID");
    return fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8").trim() || null;
  } catch {
    return null;
  }
}
