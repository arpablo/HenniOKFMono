import type { IndexBuild } from "../apps/bundle-viewer/src/lib/index-builder";

/**
 * Loaded before every test file. Vitest compiles the TypeScript of the
 * packages, a thread of Node does not, so the bundle viewer builds its index
 * in the process of the test here, and a request waits for the whole
 * reading. The browser tests run the thread. It sets the slot that
 * `configureReading()` of the viewer sets, without loading the viewer.
 */
const slot = globalThis as unknown as Record<symbol, unknown>;
slot[Symbol.for("okfmono.bundle-viewer.reading")] = {
  waitMs: 60_000,
  build: async (b: IndexBuild) => {
    const { buildIndex } = await import("@okfmono/okf-index/build");
    return buildIndex(b.bundles, b.target, b.early, null, b.previous, {
      extensions: b.extensions,
      origin: b.origin,
    }).findings;
  },
};
