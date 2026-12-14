import { createHash } from "node:crypto";
import type { Encoder } from "./encoder";
import { type PageText, passagesOf } from "./passages";
import type { VectorStore } from "./store";

export type ReconcileOptions = {
  /** The pages of the index the vectors shall match. */
  pages: Iterable<PageText>;
  /** What names that index; the store keeps it with the vectors. */
  stamp: string;
  store: VectorStore;
  encoder: Encoder;
  /** How many passages go to the encoder at once; 4 by default. */
  batch?: number;
  /** Called between batches, so that a query never waits behind more than one. */
  pause?: () => Promise<void>;
  /** True once the work should stop, such as when a newer index was published. */
  cancelled?: () => boolean;
  /** Called after every page with the pages done so far. */
  progress?: (done: number) => void;
};

export type ReconcileResult = {
  pages: number;
  passages: number;
  /** How many passages went to the encoder; the others had their vector. */
  encoded: number;
  removed: number;
  /** False when `cancelled` stopped it; the state then stays incomplete. */
  complete: boolean;
};

/** What the passages of a page are cut from: its title and its text. */
const textHashOf = (page: PageText) =>
  createHash("sha256").update(`${page.title}\u0000${page.text}`).digest("hex");

/**
 * Brings the vectors in line with the pages of an index. A page whose title
 * and text are those its passages were cut from is skipped without cutting
 * it again, which costs the tokenizer the most time. A passage whose
 * input already has a vector takes it, whatever page it stood on, so a
 * refresh without changes encodes nothing. Each page is written in one
 * transaction, so a stop loses one batch at most and the next run goes on.
 * At the end the pages that are gone are removed and the state says that
 * the vectors match the index.
 */
export async function reconcile(options: ReconcileOptions): Promise<ReconcileResult> {
  const { store, encoder, stamp } = options;
  const size = Math.max(1, options.batch ?? 4);
  const result: ReconcileResult = {
    pages: 0,
    passages: 0,
    encoded: 0,
    removed: 0,
    complete: false,
  };
  if (store.state()?.stamp !== stamp) store.setState(stamp, false);
  const keep = new Set<string>();
  for (const page of options.pages) {
    if (options.cancelled?.()) return result;
    keep.add(`${page.bundle}\u0001${page.pageId}`);
    const textHash = textHashOf(page);
    const stored = store.hashesOf(page.bundle, page.pageId);
    if (stored.length > 0 && store.textHashOf(page.bundle, page.pageId) === textHash) {
      result.pages++;
      result.passages += stored.length;
      options.progress?.(result.pages);
      continue;
    }
    const passages = await passagesOf(page, encoder);
    result.pages++;
    result.passages += passages.length;
    const same =
      stored.length === passages.length && passages.every((p, i) => p.hash === stored[i]);
    if (!same) {
      const vectors = passages.map((p) => store.vectorOf(p.hash));
      const missing = passages.flatMap((p, i) => (vectors[i] ? [] : [i]));
      for (let from = 0; from < missing.length; from += size) {
        const part = missing.slice(from, from + size);
        const encoded = await encoder.encodePassages(part.map((i) => passages[i].input));
        part.forEach((i, n) => (vectors[i] = encoded[n]));
        result.encoded += part.length;
        await options.pause?.();
        if (options.cancelled?.()) return result;
      }
      store.replacePage(
        page.bundle,
        page.pageId,
        passages.map((p, i) => ({
          ordinal: p.ordinal,
          start: p.start,
          hash: p.hash,
          vector: vectors[i]!,
        })),
        textHash,
      );
    } else store.setTextHash(page.bundle, page.pageId, textHash);
    options.progress?.(result.pages);
  }
  result.removed = store.prune(keep);
  store.setState(stamp, true);
  store.dropOthers();
  result.complete = true;
  return result;
}
