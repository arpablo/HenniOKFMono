import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { EXTENSIONS } from "@okfmono/okf/extensions";
import { GUEST_OPTIONS } from "@okfmono/okf-accounts/roles";
import { readGuestAccess } from "@okfmono/okf-next/guest-access";
import { pageRequires } from "@okfmono/okf-next/session";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { VIEWER_PATH } from "../../../lib/addresses";
import { readExtensions } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { releaseOrigin } from "../../../lib/release-admin";
import { setGuestAccessAction, switchExtensionAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.viewerSettings.title };
}

/** One switch: its name and state, what it does, and the form with its button. */
function SwitchCard({
  name,
  state,
  text,
  form,
  children,
}: {
  name: string;
  state: string;
  text: string;
  form: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
      <div className="min-w-0 wrap-anywhere sm:flex-1">
        <h3 className="text-lg font-medium text-okf-ink">
          {name}{" "}
          <span className="ml-2 text-xs font-semibold tracking-wider text-okf-muted uppercase">
            {state}
          </span>
        </h3>
        <p className="mt-1 text-[15px] leading-relaxed text-okf-text">{text}</p>
        {children}
      </div>
      {form}
    </div>
  );
}

const CARD = "rounded-okf border border-okf-line bg-okf-canvas px-5 py-4";

/**
 * The configuration of the viewer for the admin, in two sections. Guests:
 * what they may beyond reading the bundles, from `access.json` of the data
 * directory. Extensions: what the viewer does beyond plain OKF, each part
 * with what it reads, from `extensions.json`, also before the next reading.
 */
export default async function ViewerSettingsPage() {
  await ensureInstance();
  await pageRequires("extensions", VIEWER_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const A = t.accessSettings;
  const E = t.extensionSettings;
  const allowed = readGuestAccess();
  const on = readExtensions(loaded.library.config);
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{t.viewerSettings.title}</h1>
      <p className="okf-muted">{t.viewerSettings.text}</p>

      <section id="guests" aria-labelledby="guests-title" className="mt-10 scroll-mt-32">
        <h2 id="guests-title" className="text-2xl font-medium text-okf-ink">
          {A.title}
        </h2>
        <p className="okf-muted mt-2">{A.text}</p>
        <ul className="mt-5 space-y-4">
          {GUEST_OPTIONS.map((option) => {
            const open = allowed.includes(option);
            const name = A.names[option];
            return (
              <li
                key={option}
                data-guest-option={option}
                data-on={open ? "1" : "0"}
                className={CARD}
              >
                <SwitchCard
                  name={name}
                  state={open ? A.allowed : A.signedIn}
                  text={A.texts[option]}
                  form={
                    <form action={setGuestAccessAction}>
                      <input type="hidden" name="option" value={option} />
                      <input type="hidden" name="allowed" value={open ? "0" : "1"} />
                      <button
                        type="submit"
                        className="okf-button"
                        aria-label={format(open ? A.forbidLabel : A.allowLabel, { name })}
                      >
                        {open ? A.forbid : A.allow}
                      </button>
                    </form>
                  }
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section
        id="extensions"
        aria-labelledby="extensions-title"
        className="mt-12 scroll-mt-32"
      >
        <h2 id="extensions-title" className="text-2xl font-medium text-okf-ink">
          {E.title}
        </h2>
        <p className="okf-muted mt-2">{E.text}</p>
        {releaseOrigin() && (
          <p className="mt-3">
            <Link href="/settings/plugins" className="okf-button">
              {t.releases.title}
            </Link>
          </p>
        )}
        <ul className="mt-5 space-y-4">
          {EXTENSIONS.map((e) => {
            const active = on.has(e.id);
            const name = E.names[e.id];
            const reads = [
              ...e.types.map((k) => EXTENSION_TYPES[k]),
              ...(e.key ? [e.key] : []),
            ];
            return (
              <li
                key={e.id}
                data-extension={e.id}
                data-on={active ? "1" : "0"}
                className={CARD}
              >
                <SwitchCard
                  name={name}
                  state={active ? E.on : E.off}
                  text={E.texts[e.id]}
                  form={
                    <form action={switchExtensionAction}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="on" value={active ? "0" : "1"} />
                      <button
                        type="submit"
                        className="okf-button"
                        aria-label={format(active ? E.switchOffLabel : E.switchOnLabel, {
                          name,
                        })}
                      >
                        {active ? E.switchOff : E.switchOn}
                      </button>
                    </form>
                  }
                >
                  {reads.length > 0 && (
                    <p className="mt-2 text-sm text-okf-muted">
                      {E.reads}{" "}
                      {reads.map((r, i) => (
                        <span key={r}>
                          {i > 0 && ", "}
                          <code>{r}</code>
                        </span>
                      ))}
                    </p>
                  )}
                </SwitchCard>
              </li>
            );
          })}
        </ul>
      </section>
    </section>
  );
}
