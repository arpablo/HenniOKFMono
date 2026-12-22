import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { type Finding, SEVERITIES, compareFindings, conformance } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { bundleFindings, closeIndex, listBundles } from "@okfmono/okf-index/read";
import { bundleRootOf, loadSources } from "@okfmono/okf-sources/load";
import { parseSourceList } from "@okfmono/okf-sources/source";
import { oneBundleLibrary } from "./one-bundle";

/**
 * Checks bundles without a running viewer, for `npm run check-bundle`: it
 * finds them at a path as `OKF_BUNDLE` does, builds an index in a temporary
 * directory and gives the findings the viewer would show. It writes nothing
 * beside the bundles. It configures the index of its process, so it does not
 * belong into the server.
 */

export type CheckedBundle = {
  /** The slug the viewer would give it. */
  bundle: string;
  title: string;
  pages: number;
  /** Conformance with OKF 0.3, which only some codes decide. */
  conformant: boolean;
  /** Errors first, then by file and line. */
  findings: Finding[];
};

export type Checked = {
  bundles: CheckedBundle[];
  /** What concerns no bundle, such as a zip file that cannot be read. */
  problems: Finding[];
};

/** Checks what stands at `target`: a bundle, a directory of bundles or a zip file. */
export async function checkBundles(target: string, now = new Date()): Promise<Checked> {
  const { sources } = parseSourceList(oneBundleLibrary(path.resolve(target)));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okf-check-"));
  try {
    const storage = path.join(dir, "sources");
    const file = path.join(dir, "index.sqlite");
    const loaded = await loadSources(sources, { storage });
    const { findings: all } = buildIndex(loaded.bundles, file, loaded.findings);
    configureIndex({
      indexFile: () => file,
      bundleRoot: bundleRootOf(sources, { storage }),
    });
    return {
      bundles: listBundles().map((b) => {
        const findings = bundleFindings(b.slug, now).sort(compareFindings);
        return {
          bundle: b.slug,
          title: b.title,
          pages: b.concepts + b.otherPages,
          conformant: conformance(findings).conformant,
          findings,
        };
      }),
      problems: all.filter((f) => f.bundle === null),
    };
  } finally {
    closeIndex();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** The result as text: a line per bundle, below it a line per finding. */
export function checkReport({ bundles, problems }: Checked): string {
  const line = (f: Finding) => {
    const place = [f.file, f.line].filter((part) => part !== null).join(":");
    return `  ${f.severity.padEnd(7)} ${place ? `${place}  ` : ""}${f.code}  ${f.text}`;
  };
  const names = {
    error: ["error", "errors"],
    warning: ["warning", "warnings"],
    info: ["info", "info"],
  };
  const counts = (findings: Finding[]) =>
    SEVERITIES.map((s) => {
      const n = findings.filter((f) => f.severity === s).length;
      return `${n} ${names[s][n === 1 ? 0 : 1]}`;
    }).join(", ");
  return [
    ...problems.map(line),
    ...bundles.flatMap((b) => [
      `${b.bundle}: ${b.pages} pages, ${counts(b.findings)}, ${
        b.conformant ? "conformant" : "not conformant"
      } with OKF 0.3`,
      ...b.findings.map(line),
    ]),
  ].join("\n");
}
