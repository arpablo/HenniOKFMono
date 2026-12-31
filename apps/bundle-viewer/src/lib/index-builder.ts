import fs from "node:fs";
import { Worker } from "node:worker_threads";
import type { Check } from "@okfmono/okf/check-version";
import type { ExtensionSet } from "@okfmono/okf/extensions";
import type { Finding } from "@okfmono/okf/findings";
import type { SourceBundle } from "@okfmono/okf-sources/load";

/**
 * Builds an index in a thread of its own, so that the server answers while
 * it does. A build reads every page of the library and would otherwise hold
 * up every request until it ends.
 */

/** What a build needs; it is copied to the thread. */
export type IndexBuild = {
  bundles: SourceBundle[];
  /** The new file; the index in use stays as it is. */
  target: string;
  /** The findings of the sources. */
  early: Finding[];
  /** The index in use, for what it remembers of revisions and the bundles that did not change. */
  previous: string;
  extensions: ExtensionSet;
  /** Against which version of OKF the bundles are checked. */
  check: Check;
  /** What the index is built from; null when it is not to be used after a restart. */
  origin: string | null;
  /** The build of the application, whose code reads the bundles; null reads every bundle. */
  reader: string | null;
  /** Reads every bundle, also an unchanged one. */
  full: boolean;
};

/** Builds the file `target` and answers with the findings. */
export type IndexBuilder = (build: IndexBuild) => Promise<Finding[]>;

/** The build in a worker thread. A failure leaves no half-written file. */
export const buildInWorker: IndexBuilder = (build) =>
  new Promise<Finding[]>((resolve, reject) => {
    // The bundler finds the thread by this form of the call.
    const worker = new Worker(new URL("./index-worker.ts", import.meta.url), {
      workerData: build,
    });
    let findings: Finding[] | null = null;
    let failure: unknown = null;
    worker.on("message", (answer: Finding[]) => (findings = answer));
    worker.on("error", (error) => (failure = error));
    // The thread has ended and holds no file open any more.
    worker.on("exit", (code) => {
      if (findings && !failure) return resolve(findings);
      for (const suffix of ["", "-journal"]) {
        fs.rmSync(/*turbopackIgnore: true*/ `${build.target}${suffix}`, { force: true });
      }
      reject(failure ?? new Error(`Building the index ended early with code ${code}.`));
    });
  });
