import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { extensionOn } from "@okfmono/okf-index/read";
import { ACCOUNT_PATHS, STATUS_PATH, STYLE_PATHS } from "@okfmono/okf-next/paths";
import { pageRequires } from "@okfmono/okf-next/session";
import { format } from "@okfmono/okf-react/i18n";
import { AttentionOverview } from "../../components/attention-overview";
import { FeatureSettings } from "../../components/feature-settings";
import { LayoutImage } from "../../components/layout-image";
import { getTexts } from "../../i18n/server";
import {
  FOLDERS_PATH,
  PRINT_LAYOUT_PATH,
  RULES_PATH,
  SETTINGS_PATH,
  SOURCES_PATH,
  VIEWER_PATH,
  VISIBILITY_PATH,
  VOCABULARY_PATH,
} from "../../lib/addresses";
import { readBackupState } from "../../lib/backup";
import { dataDirectory } from "../../lib/config";
import { featureActive } from "../../lib/extensions";
import { ensureInstance } from "../../lib/instance";
import type { LayoutPlace } from "../../lib/layouts";
import { loadLibrary } from "../../lib/load";
import { releaseOrigin } from "../../lib/release-admin";
import { semanticStatus } from "../../lib/semantic";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.settingsPage.title };
}

type Tile = {
  title: string;
  text: string;
  href: string;
  place: LayoutPlace;
};

/** A page of the admin: a photo, a title and a sentence. */
function SettingsTile({ title, text, href, place }: Tile) {
  return (
    <Link
      href={href}
      data-settings-tile
      className="okf-settings-tile group flex h-full flex-row overflow-hidden rounded-okf border border-okf-line bg-okf-canvas transition hover:border-okf-accent md:flex-col"
    >
      {/* A small photo at the left on a narrow screen, the wide one on top from md. */}
      <div className="okf-settings-tile__picture w-24 shrink-0 self-stretch overflow-hidden border-r border-okf-line bg-okf-surface md:aspect-[3/2] md:w-auto md:self-auto md:border-r-0 md:border-b">
        {/* Decoration: the title names the target. */}
        <LayoutImage place={place} className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 p-3 md:px-5 md:pt-4 md:pb-5">
        <h3 className="text-lg font-medium leading-snug text-okf-ink group-hover:text-okf-accent">
          {title}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-okf-text">{text}</p>
      </div>
    </Link>
  );
}

/** Two or three tiles of one area side by side. */
const PAIR = "grid gap-3 md:grid-cols-2 md:gap-6";
const TRIPLE = `${PAIR} lg:grid-cols-3`;

/** An area of the settings: its name and its tiles, addressed by its id. */
function Area({
  id,
  title,
  narrow = false,
  double = false,
  triple = false,
  children,
}: {
  id: string;
  title: string;
  /** One tile wide, beside other areas. */
  narrow?: boolean;
  /** Narrow, but two tiles wide from md. */
  double?: boolean;
  /** Narrow, but the whole row from md. */
  triple?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-32 ${narrow ? `flex min-w-0 flex-col ${triple ? "md:col-span-full" : double ? "md:col-span-2" : ""}` : "mt-10 md:mt-14"}`}
    >
      <h2 id={`${id}-title`} className="text-2xl font-medium text-okf-ink">
        {title}
      </h2>
      {narrow ? (
        <div className="mt-3 md:mt-5 [&>a]:h-auto">{children}</div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 md:mt-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {children}
        </div>
      )}
    </section>
  );
}

/**
 * The settings of the instance: what needs attention, then the pages of the
 * admin as tiles in five areas. Only for the admin; others are sent to
 * sign in.
 */
export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string; featureError?: string }>;
}) {
  await ensureInstance();
  await pageRequires("users", SETTINGS_PATH);
  const { t, locale } = await getTexts();
  const S = t.settingsPage;
  const loaded = await loadLibrary(locale);
  // Only a state to read: the model is named in the environment, not here.
  const semantic = await semanticStatus();
  const releases = releaseOrigin() !== null;
  const vocabulary = extensionOn("vocabulary");
  const rules = extensionOn("rules");
  const print = featureActive("pdf");
  // What stands in the library beside the sources and the folders.
  const more = Number(vocabulary) + Number(rules);
  // One to three tiles stand in the area of the viewer.
  const viewerTiles = 1 + Number(print) + Number(releases);
  return (
    <main className="mx-auto max-w-okf-page px-4 py-6 md:px-6 md:py-12">
      <p className="text-xs font-semibold tracking-wider text-okf-muted uppercase">{S.label}</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">{S.title}</h1>
      <div className="accent-rule mt-3" aria-hidden />
      <p className="mt-4 max-w-okf-prose md:mt-8 md:text-lg leading-relaxed text-okf-text">
        {S.text}
      </p>
      {loaded.state === "ready" && (
        <AttentionOverview
          library={loaded.library}
          backup={readBackupState(dataDirectory())}
          locale={locale}
          t={t}
        />
      )}
      <Area id="library" title={S.groups.library}>
        <SettingsTile
          title={t.sourceSettings.title}
          text={S.sourcesArea}
          href={SOURCES_PATH}
          place="settings-sources"
        />
        <SettingsTile
          title={t.folderSettings.title}
          text={S.foldersArea}
          href={FOLDERS_PATH}
          place="settings-folders"
        />
        {vocabulary && (
          <SettingsTile
            title={t.vocabularySettings.title}
            text={S.vocabularyArea}
            href={VOCABULARY_PATH}
            place="settings-vocabulary"
          />
        )}
        {rules && (
          <SettingsTile
            title={t.rulesSettings.title}
            text={S.rulesArea}
            href={RULES_PATH}
            place="settings-rules"
          />
        )}
        {/* It fills the row beside two or four tiles, and has one of its own below three. */}
        <div
          className={`min-w-0 empty:hidden ${["md:max-lg:col-span-2", "lg:col-span-3", "md:col-span-2"][more]}`}
        >
          <FeatureSettings t={t} locale={locale} query={await searchParams} row={more === 1} />
        </div>
      </Area>
      {/* Rows of two tiles and one from lg; three tiles take a row of their own. */}
      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:mt-14 md:grid-flow-dense md:grid-cols-2 lg:grid-cols-3">
        <Area id="people" title={S.groups.people} narrow double>
          <div className={PAIR}>
            <SettingsTile
              title={t.accounts.users.title}
              text={S.usersArea}
              href={ACCOUNT_PATHS.users}
              place="settings-users"
            />
            <SettingsTile
              title={t.visibilitySettings.title}
              text={S.visibilityArea}
              href={VISIBILITY_PATH}
              place="settings-visibility"
            />
          </div>
        </Area>
        <Area id="appearance" title={S.groups.appearance} narrow>
          <SettingsTile
            title={t.accounts.layout}
            text={S.stylesArea}
            href={STYLE_PATHS.choice}
            place="settings-styles"
          />
        </Area>
        <Area
          id="viewer"
          title={S.groups.viewer}
          narrow
          double={viewerTiles === 2}
          triple={viewerTiles === 3}
        >
          <div className={[undefined, PAIR, TRIPLE][viewerTiles - 1]}>
            <SettingsTile
              title={t.viewerSettings.title}
              text={S.viewerArea}
              href={VIEWER_PATH}
              place="settings-viewer"
            />
            {print && (
              <SettingsTile
                title={t.printSettings.title}
                text={S.printArea}
                href={PRINT_LAYOUT_PATH}
                place="settings-print"
              />
            )}
            {releases && (
              <SettingsTile
                title={t.releases.title}
                text={S.releasesArea}
                href="/settings/plugins"
                place="settings-plugins"
              />
            )}
          </div>
          {semantic && (
            <p className="mt-3 text-sm text-okf-muted" data-semantic-state={semantic.state}>
              {format(S.semantic[semantic.state], {
                model: semantic.model,
                pages: semantic.pages,
                total: semantic.total ?? "?",
              })}
              {semantic.error ? ` ${semantic.error}` : ""}
            </p>
          )}
        </Area>
        <Area id="system" title={S.groups.system} narrow>
          <SettingsTile
            title={t.accounts.status}
            text={S.statusArea}
            href={STATUS_PATH}
            place="settings-status"
          />
        </Area>
      </div>
    </main>
  );
}
