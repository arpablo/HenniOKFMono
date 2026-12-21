import type { Metadata } from "next";
import { format } from "@okfmono/okf-react/i18n";
import {
  VISIBILITY_LEVELS,
  levelIn,
  readVisibility,
  visibilityKey,
  visibilityStrict,
} from "@okfmono/okf-next/bundle-visibility";
import { pageRequires } from "@okfmono/okf-next/session";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { VISIBILITY_PATH } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { setVisibilityAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.visibilitySettings.title };
}

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

/**
 * Which bundles guests and signed-in accounts see, for the admin: one level
 * per bundle of the library, all saved with one button. A new bundle is
 * seen by everyone until the admin hides it here, or, with
 * `OKF_VISIBILITY_STRICT=true`, by the admins only until the admin releases it.
 * The admin sees every bundle. The state is the one of `visibility.json` of
 * the data directory.
 */
export default async function VisibilityPage({ searchParams }: Props) {
  await ensureInstance();
  await pageRequires("users", VISIBILITY_PATH);
  const { t, locale } = await getTexts();
  const V = t.visibilitySettings;
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const query = await searchParams;
  const levels = readVisibility();
  const collator = new Intl.Collator(locale);
  const bundles = [...loaded.library.bundles].sort(
    (a, b) => collator.compare(a.title, b.title) || a.slug.localeCompare(b.slug),
  );
  const levelOf = (directory: string) => levelIn(levels, directory);
  const released = bundles.filter((b) => levelOf(b.directory) !== "admin").length;
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{V.title}</h1>
      <p className="okf-muted">
        {V.text} {visibilityStrict() ? V.newStrict : V.newOpen}
      </p>
      <ul className="mt-4 space-y-1 text-[15px] leading-relaxed text-okf-text">
        {VISIBILITY_LEVELS.map((level) => (
          <li key={level}>
            <strong className="font-medium text-okf-ink">{V.levels[level]}:</strong>{" "}
            {V.levelTexts[level]}
          </li>
        ))}
      </ul>
      {query.saved === "1" && (
        <p role="status" className="mt-6 text-okf-ink" data-visibility-saved>
          {V.saved}
        </p>
      )}
      {query.error === "1" && (
        <p role="alert" className="mt-6 text-okf-error">
          {V.error}
        </p>
      )}
      {bundles.length === 0 ? (
        <p className="mt-8 okf-muted">{V.none}</p>
      ) : (
        <form action={setVisibilityAction} className="mt-8">
          <p className="okf-muted text-sm">
            {format(V.count, { released, total: bundles.length })}
          </p>
          <ul className="mt-3 space-y-3">
            {bundles.map((b) => {
              const key = visibilityKey(b.directory);
              const level = levelOf(b.directory);
              return (
                <li
                  key={b.slug}
                  data-visibility-bundle={b.slug}
                  data-level={level}
                  className="flex flex-col gap-3 rounded-okf border border-okf-line bg-okf-canvas px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 wrap-anywhere sm:flex-1">
                    <p className="text-lg font-medium text-okf-ink">{b.title}</p>
                    <p className="text-sm text-okf-muted">{b.slug}</p>
                  </div>
                  <div className="text-sm font-medium sm:w-56">
                    <select
                      name={`level:${key}`}
                      defaultValue={level}
                      aria-label={format(V.levelLabel, { name: b.title })}
                      className="w-full min-w-0 rounded-okf border border-okf-faint bg-okf-canvas p-3"
                    >
                      {VISIBILITY_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {V.levels[l]}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="submit" className="okf-button okf-button--primary mt-6">
            {V.save}
          </button>
        </form>
      )}
    </section>
  );
}
