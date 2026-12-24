import path from "node:path";
import { indexStamp } from "@okfmono/okf-index/read";
import {
  type ClosePage,
  type SearchFilter,
  rankable,
  searchDocuments,
} from "@okfmono/okf-index/search";
import type { Semantic, SemanticStatus } from "@okfmono/okf-embeddings/service";
import { dataDirectory } from "./config";

/**
 * The semantic search of the application, from the environment:
 *
 * - `OKF_EMBEDDING_MODEL`: the name of a model profile, a key of `PROFILES`
 *   such as `multilingual-e5-small`. Unset or empty, the semantic search is off and
 *   nothing of it is loaded: no package, no native library, no file.
 * - `OKF_EMBEDDING_DOWNLOAD`: `false` forbids fetching the files of the
 *   model; they must then lie in `models/<profile>/` of the data directory.
 *
 * There is no switch in the interface. The files of the model lie in
 * `models/` and the vectors in `semantic/vectors.sqlite` of the data
 * directory. A name that is no profile makes the search unavailable and
 * says so; it never falls back to another model.
 */

export type SemanticConfig = { model: string; download: boolean };

/** The configuration, or null when the semantic search is off. */
export function readSemanticConfig(
  env: Record<string, string | undefined> = process.env,
): SemanticConfig | null {
  const model = env.OKF_EMBEDDING_MODEL?.trim() ?? "";
  if (!model) return null;
  return { model, download: env.OKF_EMBEDDING_DOWNLOAD?.trim().toLowerCase() !== "false" };
}

type Slot = {
  /** What it was made for: another environment makes another one, as in tests. */
  key: string;
  made: Promise<Semantic | null>;
  /**
   * The service once `made` has settled, for a state that is asked for
   * synchronously. It lies here and not in the module, which Next.js loads
   * once per route: the first question of a route finds it too.
   */
  service?: Semantic | null;
  /** Why there is none although a model is named. */
  error: string | null;
};

const SLOT = Symbol.for("okf-bundle-viewer.semantic");
const slot = globalThis as unknown as Record<symbol, Slot | undefined>;

function current(): Slot | null {
  const config = readSemanticConfig();
  if (!config) return null;
  const data = dataDirectory();
  const key = JSON.stringify([config, data]);
  const known = slot[SLOT];
  if (known?.key === key) return known;
  const made: Slot = { key, error: null, made: Promise.resolve(null) };
  made.made = (async () => {
    // Imported only here: without a model none of the package is loaded.
    const { PROFILES, profileByName } = await import("@okfmono/okf-embeddings/profile");
    const profile = profileByName(config.model);
    if (!profile) {
      made.error = `OKF_EMBEDDING_MODEL names no known model. Known are ${Object.keys(PROFILES).join(", ")}.`;
      console.error(`semantic: ${made.error}`);
      return null;
    }
    const { createSemantic } = await import("@okfmono/okf-embeddings/service");
    return createSemantic({
      profile,
      models: path.join(data, "models"),
      vectors: path.join(data, "semantic", "vectors.sqlite"),
      download: config.download,
      index: () => {
        const stamp = indexStamp();
        if (!stamp) return null;
        const pages = searchDocuments();
        return { stamp, pages, total: pages.length };
      },
    });
  })().catch((cause) => {
    made.error = "The semantic search could not be loaded.";
    console.error(`semantic: ${made.error}`, cause);
    return null;
  });
  void made.made.then((semantic) => (made.service = semantic));
  slot[SLOT] = made;
  return made;
}

/**
 * Brings the vectors in line with the index in use, in the background. The
 * library calls it after it published an index and once at its first load.
 * Without a model it does nothing.
 */
export function scheduleSemantic(): void {
  void current()?.made.then((semantic) => semantic?.schedule());
}

/** The state for the admin: null when the semantic search is off. */
export async function semanticStatus(): Promise<SemanticStatus | null> {
  const config = readSemanticConfig();
  const made = current();
  if (!config || !made) return null;
  const semantic = await made.made;
  return (
    semantic?.status() ?? {
      model: config.model,
      state: "unavailable",
      pages: 0,
      total: null,
      error: made.error,
    }
  );
}

/** The ranking as the MCP server takes it: `off` without a model. */
export const mcpSemantic = {
  state: (): "off" | "indexing" | "unavailable" | "ready" => {
    const made = current();
    if (!made) return "off";
    return made.service?.status().state ?? (made.error ? "unavailable" : "indexing");
  },
  rank: async (
    query: string,
    allowed: (bundle: string, pageId: string) => boolean,
    limit: number,
  ) => (await current()?.made)?.rank(query, allowed, limit) ?? null,
};

/**
 * How many pages close in meaning a reader gets at most. The ranking has no
 * threshold and always finds its closest pages, so a long list would end in
 * pages that have nothing to do with the query.
 */
export const CLOSE_PAGES = 10;

/**
 * The pages closest in meaning to the query of a reader, among those the
 * reader sees and the filter lets through. Null without a model, while the
 * vectors are computed and after a failure: the search then goes by words.
 */
export async function closePages(q: string, filter: SearchFilter): Promise<ClosePage[] | null> {
  const semantic = await current()?.made;
  return (await semantic?.rank(q, rankable(filter), CLOSE_PAGES)) ?? null;
}

/**
 * The pages closest in meaning to a page, among those `allowed`, for
 * `relatedPages()`. Null like `closePages()`.
 */
export async function relatedRanking(
  page: { bundle: string; pageId: string },
  allowed: (bundle: string, pageId: string) => boolean,
  limit: number,
): Promise<ClosePage[] | null> {
  const semantic = await current()?.made;
  return semantic?.related(page, allowed, limit) ?? null;
}
