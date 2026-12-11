import Link from "next/link";
import type { EdgeRow } from "@okfmono/okf-index/read";
import type { PageLink } from "@okfmono/okf-index/view";
import type { OkfLabels } from "./labels-en";

/** The kinds of edges in the order the panel groups them. */
const KINDS = [
  "embed",
  "link",
  "superseded_by",
  "sources",
  "resource",
  "computation",
  "executor",
  "attester",
] as const;

/**
 * The panel "Linked from": the concepts of the same bundle whose links or
 * path fields point to this page, grouped by kind, each page once per kind,
 * sorted by title. A page that embeds this one stands under "Embed it" and
 * not again among the links. On a deprecated page it is titled "Still linked from",
 * which helps to retire it. `edges` come from `edgesTo()` of
 * `@okfmono/okf-index/read`, `page` from `pageLink()` of its view.
 */
export function LinkedFrom({
  edges,
  page,
  deprecated = false,
  t,
}: {
  edges: EdgeRow[];
  page: (pageId: string) => PageLink | null;
  deprecated?: boolean;
  t: OkfLabels;
}) {
  const embedding = new Set(edges.filter((e) => e.kind === "embed").map((e) => e.from));
  const groups = KINDS.map((kind) => {
    // An embed is a link too; it is listed once.
    const seen = new Set<string>(kind === "link" ? embedding : []);
    const items = edges
      .filter((e) => e.kind === kind && !seen.has(e.from) && seen.add(e.from))
      .map((e) => ({ id: e.from, link: page(e.from) }))
      .filter((x): x is { id: string; link: PageLink } => x.link !== null)
      .sort((a, b) => a.link.title.localeCompare(b.link.title));
    return { kind, items };
  }).filter((g) => g.items.length > 0);
  if (groups.length === 0) return null;
  return (
    <section aria-labelledby="okf-linked-from-title" className="okf-panel okf-linked-from">
      <h2 id="okf-linked-from-title" className="okf-panel__title">
        {deprecated ? t.reading.stillLinkedFrom : t.reading.linkedFrom}
      </h2>
      {groups.map((g) => (
        <div key={g.kind} className="okf-linked-from__group" data-kind={g.kind}>
          <h3 className="okf-linked-from__kind">{t.reading.edges[g.kind]}</h3>
          <ul>
            {g.items.map((x) => (
              <li key={x.id}>
                <Link href={x.link.href}>{x.link.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
