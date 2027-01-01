import { INDEX_FILE } from "../resolve.ts";
import { indexFilesRules } from "../rules/index-files.ts";
import { checkModule } from "./module.ts";

/** The `index.md` in the root, its keys under OKF 0.1 and 0.2, and those of the folders. */
export const indexFiles = checkModule(indexFilesRules, ({ pages, root, version }, report) => {
  if (!pages.some((p) => p.file === INDEX_FILE)) {
    report("index-missing", null, "The bundle has no index.md in its root; it is read anyway.");
  }
  for (const p of pages) {
    if (p.kind === "index" && p.file !== INDEX_FILE && p.hasFrontMatter) {
      report(
        "index-front-matter",
        p.file,
        "An index.md below the bundle root has front matter; it is ignored.",
        1,
      );
    }
  }
  // Only OKF 0.1 and 0.2 have this rule; under 0.3 the finding is left out.
  const keys = Object.keys(root ?? {}).filter((k) => k !== "okf_version");
  if (keys.length > 0) {
    report(
      "root-index-keys",
      INDEX_FILE,
      `OKF ${version} allows only okf_version in the front matter of the root index.md, not ${keys.join(", ")}. If the bundle follows OKF 0.3, declare okf_version "0.3".`,
      1,
    );
  }
});
