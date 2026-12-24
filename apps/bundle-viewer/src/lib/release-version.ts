import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * The version of an installation from the source code: what `git describe`
 * says of it, such as `v0.2.0` or `v0.2.0-5-g1c75490`, or null. In the source
 * code of a release Git has written it into `version.txt` (`export-subst` in
 * `.gitattributes`); that file comes first, because the folder may lie in
 * another repository. A clone is asked itself. The image gets its version
 * when it is built (`docker/Dockerfile`).
 */
export function sourceVersion(directory: string): string | null {
  const written = fs.readFileSync(path.join(directory, "version.txt"), "utf8").trim();
  if (!written.startsWith("$Format")) return written || null;
  try {
    return (
      execFileSync("git", ["describe", "--tags", "--match", "v[0-9]*"], {
        cwd: directory,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() || null
    );
  } catch {
    // No Git, no clone, or a clone without the tags.
    return null;
  }
}
