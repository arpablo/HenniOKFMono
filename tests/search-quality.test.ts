import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { getPage, indexStamp } from "@okfmono/okf-index/read";
import {
  type ClosePage,
  type SearchFilter,
  rankable,
  search,
  searchDocuments,
} from "@okfmono/okf-index/search";
import { PROFILES } from "@okfmono/okf-embeddings/profile";
import { createSemantic } from "@okfmono/okf-embeddings/service";
import { cleanUp, setIndex, tempDir } from "../test-support/helpers";
import { KINDS, type Kind, QUESTIONS, type Question } from "./search-questions";

/**
 * How often a page that answers a question stands among the first five hits,
 * over the bundles of `examples/` and `manuals/`: each question within its
 * bundle and in the whole library. The numbers are a floor for a change of the
 * search, one below what was measured on 2026-12-22 where that is not ten
 * plain words, because the manuals change too. Raise them when it gets better.
 *
 * With `OKF_TEST_MODELS`, a directory that holds the files of a model, such as
 * in `multilingual-e5-small/`, the search with the ranking by meaning is
 * measured too, for each model that is there. That takes two to four minutes
 * per model. `OKF_SEARCH_REPORT=1` prints the misses.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const MODELS = process.env.OKF_TEST_MODELS;
/** The first hits a reader looks at. */
const TOP = 5;
/** As many pages as the viewer takes from the ranking by meaning (`CLOSE_PAGES`). */
const CLOSE = 10;

const roots = Object.fromEntries(
  ["examples", "manuals"].flatMap((dir) =>
    fs
      .readdirSync(path.join(ROOT, dir), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => [e.name, path.join(ROOT, dir, e.name)] as const),
  ),
);

/** Past Vitest, which holds back what a test that passes prints. */
const report = (line: string) => process.stdout.write(`${line}\n`);

type Close = (q: string, filter: SearchFilter) => Promise<ClosePage[] | null>;

/** The bundles that hold the same manual: in the library a copy answers as well. */
const family = (bundle: string) => (bundle.startsWith("fina-") ? "fina-" : bundle);

async function found(question: Question, library: boolean, close?: Close): Promise<boolean> {
  const filter = { bundle: library ? null : question.bundle };
  const result = search(question.q, filter, 20, 0, new Date(), {
    anyWord: true,
    correct: true,
    close: await close?.(question.q, filter),
  })!;
  const top = result.hits.slice(0, TOP).map((h) => ({
    bundle: h.bundle,
    route: getPage(h.bundle, h.pageId)!.route,
  }));
  const hit = top.some(({ bundle, route }) =>
    question.pages.some((p) =>
      library
        ? bundle.startsWith(family(question.bundle)) && (route === p || route.endsWith(`/${p}`))
        : route === p,
    ),
  );
  if (!hit && process.env.OKF_SEARCH_REPORT) {
    report(
      `${library ? "library" : question.bundle}, ${question.kind}: ${question.q}\n` +
        top.map((h) => `    ${h.bundle}/${h.route}`).join("\n"),
    );
  }
  return hit;
}

/** The number of answered questions per kind, of ten each. */
async function answered(library: boolean, close?: Close): Promise<Record<Kind, number>> {
  const counts = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<Kind, number>;
  for (const q of QUESTIONS) if (await found(q, library, close)) counts[q.kind]++;
  if (process.env.OKF_SEARCH_REPORT)
    report(`${library ? "library" : "bundle"}: ${JSON.stringify(counts)}`);
  return counts;
}

function atLeast(counts: Record<Kind, number>, floor: Record<Kind, number>): void {
  for (const kind of KINDS) expect(counts[kind], kind).toBeGreaterThanOrEqual(floor[kind]);
}

let done: () => void;

beforeAll(() => {
  const dir = tempDir("search-quality");
  done = setIndex(dir, roots);
  buildIndex(
    Object.entries(roots).map(([name, root]) => ({
      name,
      directory: name,
      root,
      source: "",
      location: name,
      commit: null,
      rank: 0,
    })),
    path.join(dir, "index.sqlite"),
  );
}, 60_000);

afterAll(() => {
  done();
  cleanUp();
});

describe("the questions", () => {
  it("name pages that exist, ten of each kind", () => {
    const routes = new Map<string, Set<string>>();
    for (const { bundle, pageId } of searchDocuments()) {
      const known = routes.get(bundle) ?? new Set();
      routes.set(bundle, known.add(getPage(bundle, pageId)!.route));
    }
    const missing = QUESTIONS.flatMap((q) =>
      q.pages.filter((p) => !routes.get(q.bundle)?.has(p)).map((p) => `${q.bundle}/${p}`),
    );
    expect(missing).toEqual([]);
    for (const kind of KINDS) {
      expect(QUESTIONS.filter((q) => q.kind === kind)).toHaveLength(10);
    }
  });
});

describe("the search by words", () => {
  it("answers the questions within their bundle", async () => {
    atLeast(await answered(false), {
      words: 10,
      inflected: 7,
      misspelled: 9,
      synonym: 3,
      question: 8,
      "cross-language": 0,
    });
  });

  it("answers the questions in the whole library", async () => {
    atLeast(await answered(true), {
      words: 10,
      inflected: 7,
      misspelled: 9,
      synonym: 1,
      question: 7,
      "cross-language": 5,
    });
  });
});

const MEASURED = Object.values(PROFILES).filter(
  (p) => MODELS && fs.existsSync(path.join(MODELS, p.id)),
);

describe.skipIf(MEASURED.length === 0)("the search by words and by meaning", () => {
  it.each(MEASURED)(
    "with $id answers the questions within their bundle and in the whole library",
    async (profile) => {
      const semantic = createSemantic({
        profile,
        models: MODELS!,
        vectors: path.join(tempDir("search-vectors"), "vectors.sqlite"),
        download: false,
        index: () => {
          const pages = searchDocuments();
          return { stamp: indexStamp()!, pages, total: pages.length };
        },
        log: () => {},
      });
      semantic.schedule();
      await semantic.idle();
      expect(semantic.status().state).toBe("ready");
      const close: Close = (q, filter) => semantic.rank(q, rankable(filter), CLOSE);
      const bundle = await answered(false, close);
      const library = await answered(true, close);
      semantic.close();
      atLeast(bundle, {
        words: 10,
        inflected: 8,
        misspelled: 9,
        synonym: 7,
        question: 9,
        "cross-language": 8,
      });
      atLeast(library, {
        words: 10,
        inflected: 8,
        misspelled: 9,
        synonym: 4,
        question: 7,
        "cross-language": 8,
      });
    },
    900_000,
  );
});
