import type { Metadata } from "next";
import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { EXTENSIONS } from "@okfmono/okf/extensions";
import { GUEST_OPTIONS } from "@okfmono/okf-accounts/roles";
import { readGuestAccess } from "@okfmono/okf-next/guest-access";
import { isDesktop } from "@okfmono/okf-next/instance";
import { pageRequires } from "@okfmono/okf-next/session";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../components/notices";
import { NumberRow, SwitchRow, SwitchSection } from "../../../components/switch-section";
import { getTexts } from "../../../i18n/server";
import {
  PRINT_LAYOUT_PATH,
  RULES_PATH,
  VIEWER_PATH,
  VOCABULARY_PATH,
} from "../../../lib/addresses";
import { MAX_ICON_HEIGHT, readIconHeight } from "../../../lib/display";
import { DESKTOP_OFF, FEATURE_IDS, SWITCH_IDS, readSwitches } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { releaseOrigin } from "../../../lib/release-admin";
import { setGuestAccessAction, setIconHeightAction, switchExtensionAction } from "./actions";

export const dynamic = "force-dynamic";

/** What the desktop application leaves out: its one person neither rates nor publishes plugins. */
const DESKTOP_HIDDEN = new Set<string>(["skills", ...DESKTOP_OFF]);

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.viewerSettings.title };
}

/**
 * The configuration of the viewer for the admin, in three sections that fold,
 * with a toggle per row and the explanations behind "?". Guests:
 * what they may beyond reading the bundles, from `access.json` of the data
 * directory. Extensions: what the viewer does beyond plain OKF, each part
 * with what it reads, and the features of the viewer itself, from `extensions.json`, also before the next reading.
 * Text: up to which height an image in a sentence stays in its line, from `display.json`.
 * In the desktop application (`OKF_MODE=desktop`) the one person changes the
 * extensions and the text without signing in, and the guests are left out.
 */
export default async function ViewerSettingsPage() {
  await ensureInstance();
  const desktop = isDesktop();
  if (!desktop) await pageRequires("extensions", VIEWER_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const V = t.viewerSettings;
  const A = t.accessSettings;
  const E = t.extensionSettings;
  const D = t.displaySettings;
  const allowed = readGuestAccess();
  const on = readSwitches(loaded.library.config);
  const shownIds = SWITCH_IDS.filter((id) => !(desktop && DESKTOP_HIDDEN.has(id)));
  const count = (n: number, total: number) => format(V.count, { n, total });
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{V.title}</h1>
      {!desktop && (
        <SwitchSection
          id="guests"
          title={A.title}
          count={count(allowed.length, GUEST_OPTIONS.length)}
          help={A.text}
          helpLabel={format(V.help, { name: A.title })}
        >
          {GUEST_OPTIONS.map((option) => {
            const open = allowed.includes(option);
            return (
              <SwitchRow
                key={option}
                data-guest-option={option}
                name={A.names[option]}
                on={open}
                help={A.texts[option]}
                helpLabel={format(V.help, { name: A.names[option] })}
                action={setGuestAccessAction}
                fields={{ option, allowed: open ? "0" : "1" }}
              />
            );
          })}
        </SwitchSection>
      )}
      <SwitchSection
        id="extensions"
        title={E.title}
        count={count(shownIds.filter((id) => on.has(id)).length, shownIds.length)}
        help={E.text}
        helpLabel={format(V.help, { name: E.title })}
      >
        {EXTENSIONS.filter((e) => !(desktop && DESKTOP_HIDDEN.has(e.id))).map((e) => {
          const active = on.has(e.id);
          return (
            <SwitchRow
              key={e.id}
              data-extension={e.id}
              name={E.names[e.id]}
              on={active}
              help={E.texts[e.id]}
              helpLabel={format(V.help, { name: E.names[e.id] })}
              reads={{
                label: E.reads,
                names: [...e.types.map((k) => EXTENSION_TYPES[k]), ...(e.key ? [e.key] : [])],
              }}
              link={
                e.id === "skills" && releaseOrigin()
                  ? { href: "/settings/plugins", label: t.releases.title }
                  : e.id === "vocabulary" && active && !desktop
                    ? { href: VOCABULARY_PATH, label: t.vocabularySettings.setUp, beside: true }
                    : e.id === "rules" && active && !desktop
                      ? { href: RULES_PATH, label: t.vocabularySettings.setUp, beside: true }
                      : undefined
              }
              action={switchExtensionAction}
              fields={{ id: e.id, on: active ? "0" : "1" }}
            />
          );
        })}
        {FEATURE_IDS.filter((id) => !(desktop && DESKTOP_HIDDEN.has(id))).map((id) => {
          const active = on.has(id);
          return (
            <SwitchRow
              key={id}
              data-extension={id}
              name={E.names[id]}
              on={active}
              link={
                id === "pdf" && active
                  ? { href: PRINT_LAYOUT_PATH, label: t.vocabularySettings.setUp, beside: true }
                  : undefined
              }
              help={E.texts[id]}
              helpLabel={format(V.help, { name: E.names[id] })}
              action={switchExtensionAction}
              fields={{ id, on: active ? "0" : "1" }}
            />
          );
        })}
      </SwitchSection>
      <SwitchSection
        id="text"
        title={D.title}
        help={D.text}
        helpLabel={format(V.help, { name: D.title })}
      >
        <NumberRow
          name={D.iconHeight.name}
          value={readIconHeight(loaded.library.config)}
          max={MAX_ICON_HEIGHT}
          unit={D.iconHeight.unit}
          field="iconHeight"
          help={D.iconHeight.help}
          helpLabel={format(V.help, { name: D.iconHeight.name })}
          save={D.save}
          action={setIconHeightAction}
        />
      </SwitchSection>
    </section>
  );
}
