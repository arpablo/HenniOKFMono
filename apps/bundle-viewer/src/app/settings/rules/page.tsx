import type { Metadata } from "next";
import Link from "next/link";
import { type ExtensionId, EXTENSION_IDS } from "@okfmono/okf/extensions";
import { RULE_MODULES } from "@okfmono/okf/rules";
import type { Rule, RuleModule } from "@okfmono/okf/rules/module";
import { extensionOn, listFindings, pageByFile } from "@okfmono/okf-index/read";
import { ownFindings, statedRules } from "@okfmono/okf-index/rule-pages";
import { visibilityKey } from "@okfmono/okf-next/bundle-visibility";
import { isDesktop } from "@okfmono/okf-next/instance";
import { pageRequires } from "@okfmono/okf-next/session";
import { format } from "@okfmono/okf-react/i18n";
import { DesktopRules } from "../../../components/desktop-rules";
import { NotConfiguredNotice } from "../../../components/notices";
import { SharedBundleForm } from "../../../components/shared-bundle-form";
import type { Texts } from "../../../i18n/en";
import { getTexts } from "../../../i18n/server";
import { RULES_PATH, VIEWER_PATH, findingsAddress, pageAddress } from "../../../lib/addresses";
import type { Config } from "../../../lib/config";
import { isRulesBundle } from "../../../lib/desktop-rules";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { readSharedRules } from "../../../lib/rules";
import { setRulesAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.rulesSettings.title };
}

/** The bundle the desktop application loaded for its rules, with the buttons to change it. */
function RuleBundle({
  config,
  title,
  rules,
  texts: D,
}: {
  config: Config;
  /** The title of the bundle; null when none is loaded or it cannot be read. */
  title: string | null;
  /** How many of its rules can be applied. */
  rules: number;
  texts: Texts["rulesSettings"]["desktop"];
}) {
  const same = config.rules !== null && config.rules === config.bundle;
  const state = () => {
    if (config.rules === null) return D.none;
    if (same) return D.same;
    return title === null ? D.missing : format(D.loaded, { title, n: rules });
  };
  return (
    <div
      className="mt-6 rounded-okf border border-okf-line bg-okf-canvas px-5 py-4 wrap-anywhere"
      data-rule-bundle
    >
      <h2 className="font-medium text-okf-ink">{D.title}</h2>
      <p className="mt-1 text-okf-text">{state()}</p>
      {config.rules !== null && (
        <p className="mt-1 text-sm text-okf-muted">
          <code>{config.rules}</code>
        </p>
      )}
      {title !== null && rules === 0 && <p className="mt-2 text-okf-text">{D.empty}</p>}
      <p className="mt-2 text-sm text-okf-muted">{D.hint}</p>
      <DesktopRules chosen={config.rules !== null} texts={D} />
    </div>
  );
}

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

const LIST =
  "mt-3 divide-y divide-okf-line rounded-okf border border-okf-line bg-okf-canvas wrap-anywhere";

/** The rules built into the viewer, those of OKF and the library first, then by extension. */
function builtIn(): { extension: ExtensionId | null; rules: Rule[] }[] {
  const modules: readonly RuleModule[] = RULE_MODULES;
  return [null, ...EXTENSION_IDS]
    .map((extension) => ({
      extension,
      rules: modules
        .filter((m) => (m.extension ?? null) === extension)
        .flatMap((m) => [...m.rules]),
    }))
    .filter((group) => group.rules.length > 0);
}

/**
 * The rules of the library, for the admin: the bundle whose rules count for all
 * others and the bundles left out of them, the rules the bundles state with how
 * many pages break each, those that cannot be applied, and the rules built into
 * the viewer. In the desktop application the one person loads the bundle with the
 * rules from the computer instead and leaves none out.
 */
export default async function RulesPage({ searchParams }: Props) {
  await ensureInstance();
  const desktop = isDesktop();
  if (!desktop) await pageRequires("extensions", RULES_PATH);
  const { t, locale } = await getTexts();
  const R = t.rulesSettings;
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const on = extensionOn("rules");
  const query = await searchParams;
  const choice = readSharedRules(loaded.library.config);
  const collator = new Intl.Collator(locale);
  const bundles = [...loaded.library.bundles].sort(
    (a, b) => collator.compare(a.title, b.title) || a.slug.localeCompare(b.slug),
  );
  const titles = new Map(bundles.map((b) => [b.slug, b.title]));
  const shared = bundles.find((b) =>
    desktop ? isRulesBundle(b) : visibilityKey(b.directory) === choice.shared,
  )?.slug;
  const order = new Map(bundles.map((b, i) => [b.slug, b.slug === shared ? -1 : i]));
  const rules = statedRules().sort(
    (a, b) => order.get(a.bundle)! - order.get(b.bundle)! || collator.compare(a.title, b.title),
  );
  const held = new Map<string, number>();
  for (const r of rules) held.set(r.bundle, (held.get(r.bundle) ?? 0) + 1);
  // How many pages break a rule, by its code and then by bundle.
  const broken = new Map<string, Map<string, number>>();
  for (const b of rules.length > 0 ? bundles : []) {
    for (const { code } of ownFindings(b.slug)) {
      const at = broken.get(code) ?? new Map<string, number>();
      broken.set(code, at.set(b.slug, (at.get(b.slug) ?? 0) + 1));
    }
  }
  const faulty = listFindings().filter((f) => f.code === "rule-invalid" && f.bundle !== null);
  const pages = (n: number) => (n === 1 ? R.onePage : format(R.pages, { n }));
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{R.title}</h1>
      <p className="okf-muted">{desktop ? R.desktop.text : R.text}</p>
      {!on && (
        <p className="mt-6">
          {R.off}{" "}
          <Link href={`${VIEWER_PATH}#extensions`} className="okf-link">
            {t.viewerSettings.title}
          </Link>
        </p>
      )}
      {query.saved === "1" && (
        <p role="status" className="mt-6 text-okf-ink" data-rules-saved>
          {R.saved}
        </p>
      )}
      {query.error === "1" && (
        <p role="alert" className="mt-6 text-okf-error">
          {R.error}
        </p>
      )}
      {on && (
        <>
          {desktop ? (
            <RuleBundle
              config={loaded.library.config}
              title={shared === undefined ? null : titles.get(shared)!}
              rules={shared === undefined ? 0 : (held.get(shared) ?? 0)}
              texts={R.desktop}
            />
          ) : (
            <SharedBundleForm
              bundles={bundles}
              counts={held}
              value={choice}
              action={setRulesAction}
              texts={R}
              nothing={R.noRules}
            />
          )}

          <h2 className="mt-10 text-2xl font-medium text-okf-ink">
            {R.own} <span className="text-okf-muted">({rules.length})</span>
          </h2>
          <p className="mt-2 text-sm text-okf-muted">
            {rules.length > 0 ? R.ownHint : R.nothing}
          </p>
          {rules.length > 0 && (
            <ul className={LIST}>
              {rules.map((r) => {
                const at = [...(broken.get(r.code) ?? [])];
                return (
                  <li key={r.code} className="px-4 py-3" data-rule={r.code}>
                    <p className="text-okf-ink">
                      <Link href={pageAddress(r.bundle, r.route)} className="okf-link">
                        {r.title}
                      </Link>
                      <span className="text-sm text-okf-muted">
                        {" · "}
                        {t.findings.severity[r.block.severity]}
                        {" · "}
                        {r.bundle === shared
                          ? desktop
                            ? R.desktop.from
                            : R.all
                          : format(R.here, { title: titles.get(r.bundle) ?? r.bundle })}
                      </span>
                    </p>
                    {r.text !== r.title && (
                      <p className="mt-1 text-sm text-okf-text">{r.text}</p>
                    )}
                    {at.length > 0 && (
                      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {at.map(([slug, n]) => (
                          <li key={slug}>
                            <Link
                              href={findingsAddress(slug, { code: r.code })}
                              className="okf-link"
                            >
                              {titles.get(slug) ?? slug}: {pages(n)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {faulty.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-medium text-okf-ink">
                {R.faulty} <span className="text-okf-muted">({faulty.length})</span>
              </h2>
              <p className="mt-2 text-sm text-okf-muted">{R.faultyHint}</p>
              <ul className={LIST}>
                {faulty.map((f) => {
                  const page = pageByFile(f.bundle!, f.file!);
                  return (
                    <li key={`${f.bundle}/${f.file}`} className="px-4 py-3" data-rule-faulty>
                      <p className="text-okf-ink">
                        <Link
                          href={pageAddress(f.bundle!, page?.route ?? "")}
                          className="okf-link"
                        >
                          {page?.title ?? f.file}
                        </Link>
                        <span className="text-sm text-okf-muted">
                          {" · "}
                          {titles.get(f.bundle!) ?? f.bundle}
                        </span>
                      </p>
                      <p lang="en" className="mt-1 text-sm text-okf-text">
                        {f.text}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}

      <h2 className="mt-10 text-2xl font-medium text-okf-ink">{R.builtIn}</h2>
      <p className="mt-2 text-sm text-okf-muted">{R.builtInHint}</p>
      {builtIn().map(({ extension, rules: list }) => (
        <details key={extension ?? "okf"} className="mt-3" data-built-in={extension ?? "okf"}>
          <summary className="cursor-pointer font-medium text-okf-ink">
            {extension ? t.extensionSettings.names[extension] : R.okf}{" "}
            <span className="text-okf-muted">({list.length})</span>
            {extension && !extensionOn(extension) && (
              <span className="text-sm font-normal text-okf-muted"> · {R.inactive}</span>
            )}
          </summary>
          <ul className={LIST}>
            {list.map((rule) => (
              <li key={rule.code} className="px-4 py-2 text-okf-ink">
                {rule.label[locale]}
                <span className="text-sm text-okf-muted">
                  {" · "}
                  {t.findings.severity[rule.severity]}
                  {" · "}
                  <code>{rule.code}</code>
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
