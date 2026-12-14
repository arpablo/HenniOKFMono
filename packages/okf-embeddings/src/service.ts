import path from "node:path";
import type { Encoder } from "./encoder";
import { ensureModelFiles } from "./models";
import type { PageText } from "./passages";
import { type EmbeddingProfile, fingerprint } from "./profile";
import { type Ranked, rankSemantic } from "./rank";
import { reconcile } from "./reconcile";
import { type Matrix, type VectorStore, openStore } from "./store";

/**
 * The semantic ranking of an application as one object: it fetches and
 * loads the model when first needed, keeps the vectors in line with the
 * index in the background and ranks a query. It never throws at a caller:
 * whatever fails becomes the state `unavailable`, and `rank()` answers null.
 */

/** `indexing` until the vectors match the index, `unavailable` after a failure. */
export type SemanticState = "indexing" | "ready" | "unavailable";

export type SemanticStatus = {
  model: string;
  state: SemanticState;
  /** Pages with vectors, and pages of the index as far as known. */
  pages: number;
  total: number | null;
  /** What failed, in English, without a path of the server; null otherwise. */
  error: string | null;
};

export type SemanticOptions = {
  profile: EmbeddingProfile;
  /** The directory of the models and the file of the vectors. */
  models: string;
  vectors: string;
  /** May the files of the model be fetched. */
  download: boolean;
  /** The pages of the index in use and what names that index; null without an index. */
  index: () => { stamp: string; pages: Iterable<PageText>; total: number } | null;
  /** Builds the encoder; `transformersEncoder` by default. A test passes its own. */
  encoder?: (profile: EmbeddingProfile, directory: string) => Promise<Encoder>;
  /** A query waits at most this long for the encoder; 5000 ms by default. */
  queryTimeoutMs?: number;
  log?: (line: string) => void;
};

export type Semantic = ReturnType<typeof createSemantic>;

export function createSemantic(options: SemanticOptions) {
  const { profile } = options;
  const print = fingerprint(profile);
  const log = options.log ?? ((line: string) => console.log(`semantic: ${line}`));
  let store: VectorStore | null = null;
  let encoder: Promise<Encoder> | null = null;
  let matrix: { stamp: string; data: Matrix } | null = null;
  let state: SemanticState = "indexing";
  let error: string | null = null;
  let done = 0;
  let total: number | null = null;
  let running: Promise<void> | null = null;
  let again = false;

  const fail = (what: string, cause: unknown) => {
    state = "unavailable";
    // The message of a failure may name a path of the server: only its first line, without one.
    const text = cause instanceof Error ? cause.message : String(cause);
    error = `${what}: ${text.split("\n")[0].replaceAll(options.models, "<models>")}`;
    log(error);
  };

  const theStore = () => (store ??= openStore(options.vectors, print, profile.dimensions));
  const theEncoder = () =>
    (encoder ??= (async () => {
      const directory = await ensureModelFiles(profile, options.models, {
        download: options.download,
      });
      const make =
        options.encoder ??
        (async (p: EmbeddingProfile, d: string) =>
          (await import("./transformers-encoder")).transformersEncoder(p, d));
      return make(profile, path.dirname(directory));
    })());

  const once = async () => {
    const index = options.index();
    if (!index) return;
    total = index.total;
    const s = theStore();
    const known = s.state();
    if (known?.complete && known.stamp === index.stamp) {
      done = s.pages();
      if (matrix?.stamp !== index.stamp) matrix = { stamp: index.stamp, data: s.matrix() };
      state = "ready";
      error = null;
      return;
    }
    state = "indexing";
    error = null;
    done = 0;
    const started = Date.now();
    const result = await reconcile({
      pages: index.pages,
      stamp: index.stamp,
      store: s,
      encoder: await theEncoder(),
      pause: () => new Promise((r) => setImmediate(r)),
      // A newer index is waiting: this one is not worth finishing.
      cancelled: () => again,
      progress: (n) => (done = n),
    });
    if (!result.complete) return;
    matrix = { stamp: index.stamp, data: s.matrix() };
    done = s.pages();
    state = "ready";
    log(
      `${profile.id} ready: ${result.pages} pages, ${result.passages} passages, ` +
        `${result.encoded} encoded, ${result.removed} pages removed, ` +
        `${Math.round((Date.now() - started) / 1000)} s`,
    );
  };

  return {
    profile,
    fingerprint: print,
    /**
     * Brings the vectors in line with the index, in the background. A call
     * while one runs is remembered and runs afterwards, once.
     */
    schedule(): void {
      if (running) {
        again = true;
        return;
      }
      running = (async () => {
        do {
          again = false;
          try {
            await once();
          } catch (cause) {
            // The next call tries anew, also to load the model.
            encoder = null;
            fail("The semantic search is unavailable", cause);
          }
        } while (again);
        running = null;
      })();
    },
    /** Resolves when no reconciliation runs any more; for tests and a clean stop. */
    async idle(): Promise<void> {
      while (running) await running;
    },
    status(): SemanticStatus {
      return { model: profile.id, state, pages: done, total, error };
    },
    /**
     * The pages closest to a query among those `allowed`, or null when the
     * vectors do not match the index in use, the model is not there or the
     * encoder does not answer in time. Null means: answer without it.
     */
    async rank(
      query: string,
      allowed: (bundle: string, pageId: string) => boolean,
      limit: number,
    ): Promise<Ranked[] | null> {
      const index = options.index();
      if (state !== "ready" || !matrix || !index || matrix.stamp !== index.stamp) {
        // The index changed under the vectors: catch up, and answer without them now.
        if (index && state === "ready" && matrix?.stamp !== index.stamp) this.schedule();
        return null;
      }
      const data = matrix.data;
      try {
        const vector = await Promise.race([
          theEncoder().then((e) => e.encodeQuery(query)),
          new Promise<null>((r) =>
            setTimeout(() => r(null), options.queryTimeoutMs ?? 5000).unref(),
          ),
        ]);
        return vector ? rankSemantic(vector, data, allowed, limit) : null;
      } catch (cause) {
        fail("A query could not be encoded", cause);
        return null;
      }
    },
    close(): void {
      store?.close();
      store = null;
    },
  };
}
