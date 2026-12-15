import Link from "next/link";
import { releaseOrigin } from "../../../lib/release-admin";
import type { Metadata } from "next";
import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { EXTENSIONS } from "@okfmono/okf/extensions";
import { format } from "@okfmono/okf-react/i18n";
import { pageRequires } from "@okfmono/okf-next/session";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { EXTENSIONS_PATH } from "../../../lib/addresses";
import { readExtensions } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { switchExtensionAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.extensionSettings.title };
}

/**
 * The extensions of the viewer for the admin: what it does beyond plain
 * OKF, each part with what it reads and a switch. The state is the one of
 * `extensions.json` of the data directory, also before the next reading.
 */
export default async function ExtensionsPage() {
  await ensureInstance();
  await pageRequires("extensions", EXTENSIONS_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const E = t.extensionSettings;
  const on = readExtensions(loaded.library.config);
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{E.title}</h1>
      <p className="okf-muted">{E.text}</p>
      {releaseOrigin(true) && (
        <Link href="/settings/plugins" className="okf-button">
          {t.releases.title}
        </Link>
      )}
      <ul className="mt-8 space-y-4">
        {EXTENSIONS.map((e) => {
          const active = on.has(e.id);
          const name = E.names[e.id];
          const reads = [...e.types.map((k) => EXTENSION_TYPES[k]), ...(e.key ? [e.key] : [])];
          return (
            <li
              key={e.id}
              data-extension={e.id}
              data-on={active ? "1" : "0"}
              className="rounded-okf border border-okf-line bg-okf-canvas px-5 py-4"
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                <div className="min-w-0 wrap-anywhere sm:flex-1">
                  <h2 className="text-lg font-medium text-okf-ink">
                    {name}{" "}
                    <span className="ml-2 text-xs font-semibold tracking-wider text-okf-muted uppercase">
                      {active ? E.on : E.off}
                    </span>
                  </h2>
                  <p className="mt-1 text-[15px] leading-relaxed text-okf-text">
                    {E.texts[e.id]}
                  </p>
                  <p className="mt-2 text-sm text-okf-muted">
                    {E.reads}{" "}
                    {reads.map((r, i) => (
                      <span key={r}>
                        {i > 0 && ", "}
                        <code>{r}</code>
                      </span>
                    ))}
                  </p>
                </div>
                <form action={switchExtensionAction}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="on" value={active ? "0" : "1"} />
                  <button
                    type="submit"
                    className="okf-button"
                    aria-label={format(active ? E.switchOffLabel : E.switchOnLabel, { name })}
                  >
                    {active ? E.switchOff : E.switchOn}
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
