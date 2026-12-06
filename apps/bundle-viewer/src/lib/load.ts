import type { BundleRow } from "@okfmono/okf-index/read";
import { type BundleState, currentBundle } from "./bundle";
import { NotConfigured } from "./config";

/** What a page gets: the bundle, or why there is none. */
export type Loaded =
  | { state: "ready"; bundle: BundleRow; current: BundleState }
  | { state: "not-configured" }
  | { state: "unreadable"; current: BundleState };

export async function loadBundle(): Promise<Loaded> {
  try {
    const current = await currentBundle();
    return current.bundle
      ? { state: "ready", bundle: current.bundle, current }
      : { state: "unreadable", current };
  } catch (error) {
    if (error instanceof NotConfigured) return { state: "not-configured" };
    throw error;
  }
}
