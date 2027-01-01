import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { listFiles } from "@okfmono/okf/bundle";
import { type Finding, SEVERITIES, compareFindings, conformance } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { bundleFindings } from "@okfmono/okf-index/findings";
import { closeIndex, listBundles } from "@okfmono/okf-index/read";
import { configureRules } from "@okfmono/okf-index/rule-pages";
import type { SourceOptions } from "@okfmono/okf-sources/contract";
import {
  type SourceBundle,
  bundleRootOf,
  loadSource,
  loadSources,
} from "@okfmono/okf-sources/load";
import type { ServiceSource, Source } from "@okfmono/okf-sources/source";

/**
 * Checking bundles without a running viewer: it reads sources as the viewer
 * does, builds an index in a temporary directory and gives the findings the
 * viewer would show. It writes nothing beside the bundles. It configures the
 * index of its process, so it does not belong into a server.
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

const temporary = () => fs.mkdtempSync(path.join(os.tmpdir(), "okf-check-"));

/** Says that the source of the shared rules does not hold exactly one bundle. */
export class SharedRulesError extends Error {}

/**
 * Checks the bundles of sources. The rules of the one bundle in `rules` count
 * for all of them, as a viewer applies shared rules. That bundle is checked
 * itself only when it is one of them; its `id` must differ from theirs.
 */
export async function checkSources(
  sources: Source[],
  options: { now?: Date; token?: SourceOptions["token"]; rules?: Source } = {},
): Promise<Checked> {
  const { now = new Date(), token, rules } = options;
  const dir = temporary();
  try {
    const storage = path.join(dir, "sources");
    const file = path.join(dir, "index.sqlite");
    const loaded = await loadSources(sources, { storage, token });
    let extra: SourceBundle | null = null;
    if (rules) {
      const found = (await loadSources([rules], { storage, token })).bundles;
      if (found.length !== 1) throw new SharedRulesError(`${found.length} bundles`);
      const real = fs.realpathSync(found[0].root);
      const same = loaded.bundles.find((b) => fs.realpathSync(b.root) === real);
      // Behind the others, so that no slug changes for it.
      if (!same) extra = { ...found[0], rank: sources.length };
      const { directory } = same ?? found[0];
      configureRules(() => ({
        shared: (b) => b.directory === directory,
        exempt: () => false,
      }));
    }
    const { findings: all } = buildIndex(
      extra ? [...loaded.bundles, extra] : loaded.bundles,
      file,
      loaded.findings,
    );
    configureIndex({
      indexFile: () => file,
      bundleRoot: bundleRootOf(rules ? [...sources, rules] : sources, { storage }),
    });
    const checked = listBundles().filter((b) => b.directory !== extra?.directory);
    return {
      bundles: checked.map((b) => {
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
    configureRules(null);
    closeIndex();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** A hash of the paths and contents of a bundle. */
function contentHash(root: string): string {
  const { markdown, assets } = listFiles(root);
  const hash = createHash("sha256");
  for (const p of [...markdown, ...assets].sort()) {
    hash.update(`${p}\0`).update(
      createHash("sha256")
        .update(fs.readFileSync(path.join(root, p)))
        .digest(),
    );
  }
  return hash.digest("hex");
}

/**
 * Fetches everything from a web service twice, each time from nothing, and
 * names what differs: a version that changes without the content would make
 * every viewer fetch again and again, and a content that changes without
 * the version would never reach it. A change of the source between the two
 * looks the same, so the text says what was seen, not why.
 */
export async function checkRepeated(
  source: ServiceSource,
  token?: SourceOptions["token"],
): Promise<string[]> {
  const dir = temporary();
  try {
    const read = async (name: string) => {
      const storage = path.join(dir, name);
      const { bundles } = await loadSource(source, 0, { storage, token });
      return new Map(
        bundles.map((b: SourceBundle) => [
          b.name,
          { version: b.version, content: contentHash(b.root) },
        ]),
      );
    };
    const first = await read("first");
    const second = await read("second");
    const problems: string[] = [];
    for (const id of new Set([...first.keys(), ...second.keys()])) {
      const [a, b] = [first.get(id), second.get(id)];
      if (!a || !b) problems.push(`${id}: only one of two fetches delivered it.`);
      else if (a.version !== b.version && a.content === b.content) {
        problems.push(`${id}: the version changed between two fetches, the content did not.`);
      } else if (a.version === b.version && a.content !== b.content) {
        problems.push(`${id}: the content changed between two fetches, the version did not.`);
      } else if (a.version !== b.version) {
        problems.push(`${id}: version and content changed between two fetches.`);
      }
    }
    return problems;
  } finally {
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
