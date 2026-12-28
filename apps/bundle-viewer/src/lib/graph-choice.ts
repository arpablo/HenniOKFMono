import { readGraphRequest } from "@okfmono/okf-index/graph";

/**
 * What the graph of a bundle shows, from the address: index files, the log
 * and pages without links, each unless it says `hide`. A checked box sends
 * "show" before the hidden "hide", so the first value counts.
 */
export function graphChoice(query: Record<string, string | string[] | undefined>): {
  index: boolean;
  log: boolean;
  orphans: boolean;
} {
  const request = readGraphRequest({
    get: (name) => (name === "page" ? null : ([query[name]].flat()[0] ?? null)),
  });
  if (!request || request.page !== null) return { index: true, log: true, orphans: true };
  const { index, log, orphans } = request;
  return { index, log, orphans };
}
