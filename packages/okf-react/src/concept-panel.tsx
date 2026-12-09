import Link from "next/link";
import type { PageRelation, RelationTarget } from "@okfmono/okf-index/profile";
import type { PageScp } from "@okfmono/okf-index/read";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The panel "Concept" of a page under the OKF Structured Concept Profile:
 * the concept id with a link to all its places, the revision, the language,
 * the role, and the relations grouped by their name as seen from the page.
 * `relations` come from `pageRelations()` of `@okfmono/okf-index/profile`;
 * `href` gives the address of a page at the other end, `bundleTitle` the
 * title of a bundle that is not the page's own.
 */
export function ConceptPanel({
  scp,
  relations,
  bundle,
  conceptHref,
  href,
  bundleTitle,
  t,
}: {
  scp: PageScp;
  relations: PageRelation[];
  /** The slug of the page's bundle. */
  bundle: string;
  conceptHref: (id: string) => string;
  href: (target: Extract<RelationTarget, { kind: "page" }>) => string;
  bundleTitle: (slug: string) => string | null;
  t: OkfLabels;
}) {
  const c = t.concept;
  const groups: Array<{ name: string; items: PageRelation[] }> = [];
  for (const r of relations) {
    const g = groups.find((x) => x.name === r.name);
    if (g) g.items.push(r);
    else groups.push({ name: r.name, items: [r] });
  }
  return (
    <section aria-labelledby="okf-concept-title" className="okf-panel okf-concept">
      <h2 id="okf-concept-title" className="okf-panel__title">
        {c.title}
      </h2>
      <dl className="okf-concept__fields">
        <div>
          <dt>{c.id}</dt>
          <dd className="okf-concept__id">
            {scp.id ? (
              <Link href={conceptHref(scp.id)} title={c.places}>
                <code>{scp.id}</code>
              </Link>
            ) : (
              <span className="okf-missing">{c.none}</span>
            )}
          </dd>
        </div>
        <div>
          <dt>{c.revision}</dt>
          <dd>{scp.revision}</dd>
        </div>
        <div>
          <dt>{c.language}</dt>
          <dd>
            {scp.lang ? <code>{scp.lang}</code> : <span className="okf-missing">{c.none}</span>}
          </dd>
        </div>
        {scp.role && (
          <div>
            <dt>{c.role}</dt>
            <dd>{c.roles[scp.role]}</dd>
          </div>
        )}
        {groups.map((g) => (
          <div key={g.name} data-relation={g.name}>
            <dt>{c.names[g.name as keyof typeof c.names] ?? g.name}</dt>
            <dd>
              <ul>
                {g.items.map((r) => (
                  <li
                    key={
                      r.target.kind === "page"
                        ? `${r.target.bundle}/${r.target.pageId}`
                        : r.target.id
                    }
                  >
                    {r.target.kind === "page" ? (
                      <>
                        <Link href={href(r.target)}>{r.target.title}</Link>
                        {r.target.bundle !== bundle && (
                          <span className="okf-concept__bundle">
                            {" "}
                            {format(c.inBundle, {
                              bundle: bundleTitle(r.target.bundle) ?? r.target.bundle,
                            })}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <code>{r.target.id}</code>{" "}
                        <span className="okf-concept__unresolved">{c.notInLibrary}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
