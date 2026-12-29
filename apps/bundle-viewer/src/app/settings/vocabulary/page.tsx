import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { extensionOn } from "@okfmono/okf-index/read";
import {
  type Definition,
  type UsedTerm,
  vocabulary,
  vocabularyReport,
} from "@okfmono/okf-index/vocabulary";
import { levelIn, readVisibility, visibilityKey } from "@okfmono/okf-next/bundle-visibility";
import { pageRequires } from "@okfmono/okf-next/session";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../components/notices";
import type { Texts } from "../../../i18n/en";
import { getTexts } from "../../../i18n/server";
import {
  VIEWER_PATH,
  VOCABULARY_PATH,
  pageAddress,
  tagAddress,
  typeAddress,
} from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { readSharedVocabulary } from "../../../lib/vocabulary";
import { setVocabularyAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.vocabularySettings.title };
}

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

/** How many names without a definition stand on the page before the rest folds. */
const SHOWN = 30;

/**
 * The vocabulary of the library, for the admin: the bundle whose definitions
 * count for all others, the bundles left out of it, and what is left to do for
 * one vocabulary. That is the definitions of single bundles that it overrules,
 * the names several bundles define on their own, and the types and tags nobody
 * has defined.
 */
export default async function VocabularyPage({ searchParams }: Props) {
  await ensureInstance();
  await pageRequires("extensions", VOCABULARY_PATH);
  const { t, locale } = await getTexts();
  const V = t.vocabularySettings;
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const head = (
    <>
      <h1 className="okf-title">{V.title}</h1>
      <p className="okf-muted">{V.text}</p>
    </>
  );
  if (!extensionOn("vocabulary")) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10">
        {head}
        <p className="mt-6">
          {V.off}{" "}
          <Link href={`${VIEWER_PATH}#extensions`} className="okf-link">
            {t.viewerSettings.title}
          </Link>
        </p>
      </section>
    );
  }
  const query = await searchParams;
  const { shared, exempt } = readSharedVocabulary(loaded.library.config);
  const collator = new Intl.Collator(locale);
  const bundles = [...loaded.library.bundles]
    .sort((a, b) => collator.compare(a.title, b.title) || a.slug.localeCompare(b.slug))
    .map((b) => ({ ...b, key: visibilityKey(b.directory) }));
  const defined = new Map<string, number>();
  for (const d of vocabulary().definitions) {
    defined.set(d.bundle, (defined.get(d.bundle) ?? 0) + 1);
  }
  const chosen = bundles.find((b) => b.key === shared) ?? null;
  // The chosen bundle stays in the list when it holds no definition any more.
  const choices = bundles.filter((b) => defined.has(b.slug) || b === chosen);
  const hidden = chosen && levelIn(readVisibility(), chosen.directory) !== "everyone";
  const report = vocabularyReport(locale);
  const titles = new Map(bundles.map((b) => [b.slug, b.title]));
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      {head}
      {query.saved === "1" && (
        <p role="status" className="mt-6 text-okf-ink" data-vocabulary-saved>
          {V.saved}
        </p>
      )}
      {query.error === "1" && (
        <p role="alert" className="mt-6 text-okf-error">
          {V.error}
        </p>
      )}
      <form
        action={setVocabularyAction}
        // A saved choice replaces what stands in the fields.
        key={`${shared}/${[...exempt].join(",")}`}
        className="mt-6 rounded-okf border border-okf-line bg-okf-canvas px-5 py-4"
      >
        <label className="grid gap-1 font-medium text-okf-ink">
          {V.shared}
          <select
            name="shared"
            defaultValue={shared ?? ""}
            className="w-full min-w-0 rounded-okf border border-okf-faint bg-okf-canvas p-3 font-normal"
          >
            <option value="">{V.none}</option>
            {shared !== null && !chosen && <option value={shared}>{V.gone}</option>}
            {choices.map((b) => (
              <option key={b.slug} value={b.key}>
                {format(V.option, { title: b.title, n: defined.get(b.slug) ?? 0 })}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm text-okf-muted">
          {choices.length === 0 ? V.noDefinitions : V.sharedHint}
        </p>
        {hidden && (
          <p className="mt-2 text-sm text-okf-text" data-vocabulary-hidden>
            {format(V.hidden, { title: chosen.title })}
          </p>
        )}
        <details className="mt-4" open={exempt.size > 0}>
          <summary className="cursor-pointer font-medium text-okf-ink">{V.exempt}</summary>
          <p className="mt-2 text-sm text-okf-muted">{V.exemptHint}</p>
          <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {bundles
              .filter((b) => b !== chosen)
              .map((b) => (
                <li key={b.slug}>
                  <label className="flex items-start gap-2 py-1 text-okf-text">
                    <input
                      type="checkbox"
                      name="exempt"
                      value={b.key}
                      defaultChecked={exempt.has(b.key)}
                      className="mt-1"
                    />
                    <span className="min-w-0 wrap-anywhere">{b.title}</span>
                  </label>
                </li>
              ))}
          </ul>
        </details>
        <button type="submit" className="okf-button okf-button--primary mt-5">
          {V.save}
        </button>
      </form>

      <h2 className="mt-10 text-2xl font-medium text-okf-ink">{V.toDo}</h2>
      <p className="mt-2 text-okf-text" data-vocabulary-counts>
        {format(V.counts, {
          types: report.counts.type.defined,
          allTypes: report.counts.type.total,
          tags: report.counts.tag.defined,
          allTags: report.counts.tag.total,
        })}
      </p>

      <Part title={V.overruled} hint={V.overruledHint} count={report.overruled.length} t={t}>
        {report.overruled.map(({ own, by, description, aliases }) => (
          <li key={`${own.bundle}/${own.pageId}`} className="px-4 py-3" data-overruled>
            <p className="text-okf-ink">
              <Term definition={own} t={t} />
              {by.name !== own.name && ` → ${by.name}`}
              <span className="text-sm text-okf-muted"> · {own.bundleTitle}</span>
            </p>
            {description ? (
              <dl className="mt-1 text-sm text-okf-text">
                <div>
                  <dt className="inline text-okf-muted">{V.here}</dt>{" "}
                  <dd className="inline">{own.description ?? V.noDescription}</dd>
                </div>
                <div>
                  <dt className="inline text-okf-muted">{V.sharedSays}</dt>{" "}
                  <dd className="inline">{by.description ?? V.noDescription}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-1 text-sm text-okf-muted">{V.sameDescription}</p>
            )}
            {aliases.length > 0 && (
              <p className="mt-1 text-sm text-okf-text">
                {V.unknownAliases} {aliases.join(", ")}
              </p>
            )}
          </li>
        ))}
      </Part>

      <Part title={V.several} hint={V.severalHint} count={report.several.length} t={t}>
        {report.several.map((list) => (
          <li key={`${list[0].kind}:${list[0].name}`} className="px-4 py-3" data-several>
            <p className="text-okf-ink">
              {list[0].name}
              <span className="text-sm text-okf-muted"> · {V.kinds[list[0].kind]}</span>
            </p>
            <ul className="mt-1 space-y-1 text-sm text-okf-text">
              {list.map((d) => (
                <li key={`${d.bundle}/${d.pageId}`}>
                  <Link href={pageAddress(d.bundle, d.route)} className="okf-link">
                    {d.bundleTitle}
                  </Link>
                  : {d.description ?? V.noDescription}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </Part>

      {(["type", "tag"] as const).map((kind) => {
        const list = report.undefined.filter((u) => u.kind === kind);
        return (
          <Part
            key={kind}
            title={V.missing[kind]}
            hint={V.missingHint}
            count={list.length}
            more={list.slice(SHOWN).map((u) => (
              <Missing key={u.name} term={u} titles={titles} t={t} />
            ))}
            t={t}
          >
            {list.slice(0, SHOWN).map((u) => (
              <Missing key={u.name} term={u} titles={titles} t={t} />
            ))}
          </Part>
        );
      })}
    </section>
  );
}

const LIST =
  "divide-y divide-okf-line rounded-okf border border-okf-line bg-okf-canvas wrap-anywhere";

/** One list of what is left to do; `more` is folded below it. */
function Part({
  title,
  hint,
  count,
  children,
  more = [],
  t,
}: {
  title: string;
  hint: string;
  count: number;
  children: ReactNode;
  more?: ReactNode[];
  t: Texts;
}) {
  const V = t.vocabularySettings;
  return (
    <section className="mt-8">
      <h3 className="text-lg font-medium text-okf-ink">
        {title} <span className="text-okf-muted">({count})</span>
      </h3>
      {count === 0 ? (
        <p className="mt-1 text-sm text-okf-muted">{V.nothing}</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-okf-muted">{hint}</p>
          <ul className={`mt-3 ${LIST}`}>{children}</ul>
          {more.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-okf-accent">
                {format(V.more, { n: more.length })}
              </summary>
              <ul className={`mt-3 ${LIST}`}>{more}</ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}

/** The name a definition gives, as a link to its page, with what it defines. */
function Term({ definition: d, t }: { definition: Definition; t: Texts }) {
  return (
    <>
      <Link href={pageAddress(d.bundle, d.route)} className="okf-link">
        {d.name}
      </Link>
      <span className="text-sm text-okf-muted"> · {t.vocabularySettings.kinds[d.kind]}</span>
    </>
  );
}

/** A type or tag nobody has defined, with the bundles that use it. */
function Missing({
  term: u,
  titles,
  t,
}: {
  term: UsedTerm;
  titles: ReadonlyMap<string, string>;
  t: Texts;
}) {
  const V = t.vocabularySettings;
  return (
    <li className="px-4 py-2" data-missing={u.name}>
      <Link
        href={u.kind === "type" ? typeAddress(u.name) : tagAddress(u.name)}
        className="okf-link"
      >
        {u.name}
      </Link>
      <span className="text-sm text-okf-muted">
        {" · "}
        {u.count === 1 ? V.onePage : format(V.pages, { n: u.count })}
        {" · "}
        {u.bundles.map((b) => titles.get(b) ?? b).join(", ")}
      </span>
    </li>
  );
}
