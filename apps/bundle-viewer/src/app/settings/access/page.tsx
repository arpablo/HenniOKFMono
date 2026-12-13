import type { Metadata } from "next";
import { GUEST_OPTIONS } from "@okfmono/okf-accounts/roles";
import { format } from "@okfmono/okf-react/i18n";
import { readGuestAccess } from "@okfmono/okf-next/guest-access";
import { pageRequires } from "@okfmono/okf-next/session";
import { getTexts } from "../../../i18n/server";
import { ACCESS_PATH } from "../../../lib/addresses";
import { ensureInstance } from "../../../lib/instance";
import { setGuestAccessAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.accessSettings.title };
}

/**
 * What guests may beyond reading the bundles, for the admin: reading the
 * comments and choosing a layout, each with a switch. Without a choice only
 * signed-in accounts may. The state is the one of `access.json` of the data
 * directory.
 */
export default async function AccessPage() {
  await ensureInstance();
  await pageRequires("users", ACCESS_PATH);
  const { t } = await getTexts();
  const A = t.accessSettings;
  const allowed = readGuestAccess();
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{A.title}</h1>
      <p className="okf-muted">{A.text}</p>
      <ul className="mt-8 space-y-4">
        {GUEST_OPTIONS.map((option) => {
          const on = allowed.includes(option);
          const name = A.names[option];
          return (
            <li
              key={option}
              data-guest-option={option}
              data-on={on ? "1" : "0"}
              className="rounded-okf border border-okf-line bg-okf-canvas px-5 py-4"
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                <div className="min-w-0 wrap-anywhere sm:flex-1">
                  <h2 className="text-lg font-medium text-okf-ink">
                    {name}{" "}
                    <span className="ml-2 text-xs font-semibold tracking-wider text-okf-muted uppercase">
                      {on ? A.allowed : A.signedIn}
                    </span>
                  </h2>
                  <p className="mt-1 text-[15px] leading-relaxed text-okf-text">
                    {A.texts[option]}
                  </p>
                </div>
                <form action={setGuestAccessAction}>
                  <input type="hidden" name="option" value={option} />
                  <input type="hidden" name="allowed" value={on ? "0" : "1"} />
                  <button
                    type="submit"
                    className="okf-button"
                    aria-label={format(on ? A.forbidLabel : A.allowLabel, { name })}
                  >
                    {on ? A.forbid : A.allow}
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
