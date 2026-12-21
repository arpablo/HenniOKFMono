import { FeatureSettings } from "../../components/feature-settings";
import type { Metadata } from "next";
import Link from "next/link";
import { ACCOUNT_PATHS, STATUS_PATH, STYLE_PATHS } from "@okfmono/okf-next/paths";
import { pageRequires } from "@okfmono/okf-next/session";
import { isDesktop } from "@okfmono/okf-next/instance";
import { getTexts } from "../../i18n/server";
import {
  ACCESS_PATH,
  EXTENSIONS_PATH,
  FOLDERS_PATH,
  SETTINGS_PATH,
  SOURCES_PATH,
  VISIBILITY_PATH,
} from "../../lib/addresses";
import { ensureInstance } from "../../lib/instance";
import { semanticStatus } from "../../lib/semantic";
import { format } from "@okfmono/okf-react/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.settingsPage.title };
}

/**
 * The settings of the instance: the pages of the admin as tiles, each with
 * a photo, a title and a sentence. Only for the admin; others are sent to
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
  // Only a state to read: the model is named in the environment, not here.
  const semantic = await semanticStatus();
  const areas = [
    {
      title: isDesktop() ? t.accounts.users.agentsTitle : t.accounts.users.title,
      text: isDesktop() ? t.accounts.users.agentsArea : S.usersArea,
      href: ACCOUNT_PATHS.users,
      image: "users",
    },
    { title: t.accounts.layout, text: S.stylesArea, href: STYLE_PATHS.choice, image: "styles" },
    {
      title: t.accessSettings.title,
      text: S.accessArea,
      href: ACCESS_PATH,
      // No photo of its own yet: the one of the accounts stands in.
      image: "users",
    },
    {
      title: t.visibilitySettings.title,
      text: S.visibilityArea,
      href: VISIBILITY_PATH,
      image: "visibility",
    },
    { title: t.accounts.status, text: S.statusArea, href: STATUS_PATH, image: "status" },
    {
      title: t.sourceSettings.title,
      text: S.sourcesArea,
      href: SOURCES_PATH,
      image: "sources",
    },
    {
      title: t.folderSettings.title,
      text: S.foldersArea,
      href: FOLDERS_PATH,
      image: "folders",
    },
    {
      title: t.extensionSettings.title,
      text: S.extensionsArea,
      href: EXTENSIONS_PATH,
      // No photo of its own yet: the one of the sources stands in.
      image: "sources",
    },
  ];
  return (
    <main className="mx-auto max-w-okf-page px-4 py-6 md:px-6 md:py-12">
      <p className="text-xs font-semibold tracking-wider text-okf-muted uppercase">{S.label}</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">{S.title}</h1>
      <div className="accent-rule mt-3" aria-hidden />
      <p className="mt-4 max-w-okf-prose md:mt-8 md:text-lg leading-relaxed text-okf-text">
        {S.text}
      </p>
      <ul className="mt-5 grid grid-cols-1 gap-3 md:mt-10 md:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {areas.map((a) => (
          <li key={a.href} className="h-full">
            <Link
              href={a.href}
              className="group flex h-full flex-row overflow-hidden rounded-okf border border-okf-line bg-okf-canvas transition hover:border-okf-accent md:flex-col"
            >
              {/* A small photo at the left on a narrow screen, the wide one on top from md. */}
              <div className="w-24 shrink-0 self-stretch overflow-hidden border-r border-okf-line bg-okf-surface md:aspect-[3/2] md:w-auto md:self-auto md:border-r-0 md:border-b">
                {/* Decoration: the title names the target. */}
                <img
                  src={`/settings/${a.image}.webp`}
                  alt=""
                  width={720}
                  height={483}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 p-3 md:px-5 md:pt-4 md:pb-5">
                <h2 className="text-lg font-medium leading-snug text-okf-ink group-hover:text-okf-accent">
                  {a.title}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-okf-text">{a.text}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {semantic && (
        <p className="mt-6 text-sm text-okf-muted" data-semantic-state={semantic.state}>
          {format(S.semantic[semantic.state], {
            model: semantic.model,
            pages: semantic.pages,
            total: semantic.total ?? "?",
          })}
          {semantic.error ? ` ${semantic.error}` : ""}
        </p>
      )}
      <FeatureSettings t={t} locale={locale} query={await searchParams} />
    </main>
  );
}
