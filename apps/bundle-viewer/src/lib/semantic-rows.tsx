import { ENGINE } from "@okfmono/okf-embeddings/engine";
import { profileByName } from "@okfmono/okf-embeddings/profile";
import type { SemanticStatus } from "@okfmono/okf-embeddings/service";
import { format } from "@okfmono/okf-react/i18n";
import type { StatusRow } from "@okfmono/okf-react/status";
import type { Texts } from "../i18n/en";

/**
 * The rows of the semantic search on the status page: whether it is on, the
 * library that computes the vectors, the model, and how many pages have
 * vectors. `status` is null when the search is off. Naming the library loads
 * none of it.
 */
export function semanticRows(
  status: SemanticStatus | null,
  t: Pick<Texts, "semanticStatus">,
): StatusRow[] {
  const S = t.semanticStatus;
  if (!status) return [{ name: S.state, value: S.off, hint: S.offHint }];
  const rows: StatusRow[] = [
    {
      name: S.state,
      value: S.states[status.state],
      // The message comes from the service and stays English, like the logs.
      hint: status.error ? <span lang="en">{status.error}</span> : undefined,
    },
    {
      name: S.library,
      value: `${ENGINE.name} ${ENGINE.version}`,
      hint: format(S.libraryHint, { package: ENGINE.package, runtime: ENGINE.runtime }),
    },
    {
      name: S.model,
      value: profileByName(status.model)?.upstream ?? status.model,
      hint: `OKF_EMBEDDING_MODEL=${status.model}`,
    },
  ];
  if (status.total !== null) {
    rows.push({
      name: S.pages,
      value: format(S.pagesValue, { pages: status.pages, total: status.total }),
      hint: S.pagesHint,
    });
  }
  return rows;
}
