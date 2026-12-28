import { LanguagesIcon, FolderIcon, GearIcon } from "./icons";
import { CopyId } from "./copy-id";
import Link from "next/link";
import type { ConceptCopies, ConceptPlace, PageRelation } from "@okfmono/okf-index/profile";
import type { PageScp } from "@okfmono/okf-index/read";
import { fill } from "./fill";
import { format, languageName } from "./i18n";
import { KeptDetails } from "./kept-details";
import type { OkfLabels } from "./labels-en";

/** The element ID of a place of the panel for the comment mode; `parts` say what it is. */
export function conceptPlaceId(...parts: string[]): string {
  const raw = parts.join(" ");
  // FNV-1a keeps two targets apart that read alike once cleaned.
  let hash = 0x811c9dc5;
  for (const ch of raw) {
    hash ^= ch.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const clean = raw
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  return `okf-concept-${clean}-${hash.toString(36)}`;
}

/** The attributes that make an element a place of the comment mode, with its excerpt. */
function place(id: string, excerpt: string) {
  return { id, "data-comment-place": "", "data-comment-excerpt": excerpt };
}

/** The open comments on another copy of the concept: its bundle, its route, how many. */
export type CopyCommentCount = { bundle: string; route: string; count: number };

/**
 * The panel "Concept" of a page under the OKF Structured Concept Profile:
 * the concept id with a link to all its places, the revision, the language,
 * the relations grouped by their name as seen from the page, the
 * copies in other bundles with the number of their comments ("Also in"),
 * and the translations by language. `relations` come from `pageRelations()`
 * and `copies` from `conceptCopies()` of `@okfmono/okf-index/profile`;
 * `href` gives the address of a page, `bundleTitle` the title of a bundle
 * that is not the page's own.
 *
 * In the comment mode (`comment-mode`) the panel is an area of places
 * (`data-comment-concept`): the translations, the copies, each relation and the technical details. Their
 * element IDs come from what they name (`conceptPlaceId`), not from their
 * position, so that a comment stays with its relation when others come.
 */
export function ConceptPanel({
  part,
  locale = "en",
  scp,
  relations,
  copies = { copies: [], translations: [], newer: null },
  comments = [],
  bundle,
  conceptHref,
  href,
  bundleTitle,
  t,
}: {
  part?: "overview" | "connections" | "technical";
  locale?: string;
  scp: PageScp;
  relations: PageRelation[];
  copies?: ConceptCopies;
  /** The open comments on other copies the reader may see, from `commentsOnCopies()`. */
  comments?: CopyCommentCount[];
  /** The slug of the page's bundle. */
  bundle: string;
  conceptHref: (id: string) => string;
  href: (target: Pick<ConceptPlace, "bundle" | "route">) => string;
  bundleTitle: (slug: string) => string | null;
  t: OkfLabels;
}) {
  const c = t.concept;
  const groups: Array<{ name: string; items: PageRelation[] }> = [];
  for (const r of !part || part === "connections" ? relations : []) {
    const g = groups.find((x) => x.name === r.name);
    if (g) g.items.push(r);
    else groups.push({ name: r.name, items: [r] });
  }
  const translations = (!part || part === "overview") && copies.translations.length > 0 && (
    <div
      data-concept="translations"
      {...place(
        conceptPlaceId("translations"),
        `translations: ${copies.translations.map((p) => p.lang ?? "-").join(", ")}`,
      )}
    >
      <dt>{c.translations}</dt>
      <dd>
        <ul className="okf-concept__langs">
          {copies.translations.map((p) => (
            <li key={`${p.bundle}/${p.pageId}`}>
              <Link href={href(p)} hrefLang={p.lang ?? undefined} title={p.title}>
                {p.lang ? languageName(p.lang, locale) : c.none}
              </Link>
              {p.bundle !== bundle && (
                <span className="okf-concept__bundle">
                  {" "}
                  {format(c.inBundle, { bundle: bundleTitle(p.bundle) ?? p.bundleTitle })}
                </span>
              )}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
  const otherCopies = (!part || part === "connections") && copies.copies.length > 0 && (
    <div
      data-concept="copies"
      {...place(
        conceptPlaceId("copies"),
        `also-in: ${copies.copies.map((p) => bundleTitle(p.bundle) ?? p.bundleTitle).join(", ")}`,
      )}
    >
      <dt>{c.alsoIn}</dt>
      <dd>
        <ul>
          {copies.copies.map((p) => {
            const n = comments
              .filter((x) => x.bundle === p.bundle)
              .reduce((sum, x) => sum + x.count, 0);
            return (
              <li key={`${p.bundle}/${p.pageId}`}>
                <Link href={href(p)}>
                  {p.bundle === bundle ? p.title : (bundleTitle(p.bundle) ?? p.bundleTitle)}
                </Link>
                {p.revision !== scp.revision && (
                  <span className="okf-concept__bundle">
                    {" "}
                    · {format(c.revisionN, { n: p.revision })}
                  </span>
                )}
                {n > 0 && (
                  <span className="okf-concept__bundle">
                    {" "}
                    · {n === 1 ? c.commentsOne : format(c.commentsMany, { n })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </dd>
    </div>
  );
  const links = groups.map((g) => (
    <div key={g.name} data-relation={g.name}>
      <dt>{c.names[g.name as keyof typeof c.names] ?? g.name}</dt>
      <dd>
        <ul>
          {g.items.map((r) => (
            <li
              key={
                r.target.kind === "page" ? `${r.target.bundle}/${r.target.pageId}` : r.target.id
              }
              {...place(
                conceptPlaceId(
                  "relation",
                  r.name,
                  r.target.kind === "page"
                    ? `${r.target.bundle}/${r.target.pageId}`
                    : r.target.id,
                ),
                `${r.name}: ${r.target.kind === "page" ? r.target.title : r.target.id}`,
              )}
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
  ));
  const identity = (!part || part === "technical") && (
    <KeptDetails fold="concept-technical" className="mt-3">
      <summary className="cursor-pointer text-sm font-medium">
        {part && <GearIcon />}
        {c.technical}
      </summary>
      <dl
        className="okf-concept__fields"
        {...place(
          conceptPlaceId("identity"),
          `id: ${scp.id ?? "-"} · revision: ${scp.revision} · lang: ${scp.lang ?? "-"}`,
        )}
      >
        {" "}
        <div>
          <dt>{c.id}</dt>
          <dd className="okf-concept__id">
            {scp.id ? (
              <>
                <Link href={conceptHref(scp.id)} title={c.places}>
                  <code>{scp.id}</code>
                </Link>
                <CopyId
                  value={scp.id}
                  labels={{ copy: c.copy, copied: c.copied, failed: c.copyFailed }}
                />
              </>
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
      </dl>
    </KeptDetails>
  );
  if (part) {
    if (part === "overview" && !translations) return null;
    if (part === "connections" && !otherCopies && !links.length) return null;
    return (
      <div className="okf-concept" data-comment-concept>
        {part === "overview" && (
          <KeptDetails fold="translations" className="okf-inspector-fold">
            <summary>
              <LanguagesIcon />
              {c.translations}
              <span>{copies.translations.length}</span>
            </summary>
            <dl className="okf-concept__fields">{translations}</dl>
          </KeptDetails>
        )}
        {part === "connections" && (
          <>
            {otherCopies && (
              <KeptDetails fold="copies" className="okf-inspector-fold">
                <summary>
                  <FolderIcon />
                  {c.alsoIn}
                  <span>{copies.copies.length}</span>
                </summary>
                <dl className="okf-concept__fields">{otherCopies}</dl>
              </KeptDetails>
            )}
            {links.length > 0 && <dl className="okf-concept__fields">{links}</dl>}
          </>
        )}
        {part === "technical" && identity}
      </div>
    );
  }
  return (
    <section
      aria-labelledby="okf-concept-title"
      className="okf-panel okf-concept"
      data-comment-concept
    >
      <h2 id="okf-concept-title" className="okf-panel__title">
        {c.title}
      </h2>
      <dl className="okf-concept__fields">
        {translations}
        {otherCopies}
        {links}
      </dl>
      {identity}
    </section>
  );
}

/**
 * The notice above the body of a page whose concept has a higher revision
 * elsewhere: an older copy, or a translation behind the newest revision
 * (`scp-translation-outdated`). `newer` comes from `conceptCopies()`.
 */
export function NewerRevisionNotice({
  scp,
  newer,
  href,
  t,
}: {
  scp: PageScp;
  newer: ConceptPlace | null;
  href: (place: Pick<ConceptPlace, "bundle" | "route">) => string;
  t: OkfLabels;
}) {
  if (!newer || newer.revision <= scp.revision) return null;
  const place = (
    <Link href={href(newer)}>
      {newer.title}
      {newer.lang && newer.lang !== scp.lang ? ` (${newer.lang})` : ""}
    </Link>
  );
  return (
    <div className="okf-notice okf-notice--newer" role="note">
      <p>{fill(t.concept.newer, { revision: scp.revision, newer: newer.revision, place })}</p>
    </div>
  );
}
