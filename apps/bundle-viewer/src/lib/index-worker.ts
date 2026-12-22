import { parentPort, workerData } from "node:worker_threads";
import { buildIndex } from "@okfmono/okf-index/build";
import type { IndexBuild } from "./index-builder";

/**
 * The thread that builds an index (`index-builder.ts`): it reads the
 * bundles, writes the new file and answers with the findings. It never
 * touches the index in use; the library moves the new file into place.
 */
const { bundles, target, early, previous, extensions, origin } = workerData as IndexBuild;
parentPort?.postMessage(
  buildIndex(bundles, target, early, null, previous, { extensions, origin }).findings,
);
