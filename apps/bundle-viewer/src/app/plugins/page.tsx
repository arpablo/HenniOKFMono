import { PluginAccess } from "../../components/plugin-access";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PLUGIN_FILES, PLUGINS_PATH, pluginArchivePath } from "@okfmono/okf-next/paths";
import { pluginAddresses, pluginOrigin } from "@okfmono/okf-next/plugins-route";
import {
  claudeCommands,
  codexCommands,
  pluginDescription,
  skillDescription,
} from "@okfmono/okf-plugins/export";
import { pluginsOf } from "@okfmono/okf-plugins/plugins";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { bundleAddress, pageAddress, pluginsAddress } from "../../lib/addresses";
import { extensionActive } from "../../lib/extensions";
import { bundleOf, loadLibrary } from "../../lib/load";
import { publishedList } from "../../lib/published-plugins";
import { releaseMode } from "../../lib/release-store";
import { marketplaceOf } from "../../lib/plugins";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.plugins.title };
}

const Commands = ({ lines }: { lines: string[] }) => (
  <pre className="mt-3 overflow-x-auto rounded-md bg-okf-code p-4 text-sm text-okf-code-ink">
    <code>{lines.join("\n")}</code>
  </pre>
);

/**
 * The plugins this instance makes from the skills of its bundles, of every
 * bundle or of one (`bundle`): how Claude Code and Codex load them, with
 * the addresses of this instance, and every plugin with its skills. The
 * same for an agent stands under `/plugins/install.md`.
 */
export default async function PluginsPage({ searchParams }: Props) {
  // Without the extension the viewer offers no plugins.
  if (!extensionActive("skills")) notFound();
  const { locale, t } = await getTexts();
  const base = pluginOrigin((await headers()).get("host"));
  if (!base) return <p className="mx-auto max-w-4xl px-4 py-10">{t.plugins.originMissing}</p>;
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const P = t.plugins;
  const query = (await searchParams).bundle;
  const scope = bundleOf(loaded, (Array.isArray(query) ? query[0] : query) ?? "");
  const mode = releaseMode();
  const published = mode === "managed" ? publishedList() : null;
  if (mode !== "legacy" && !published) notFound();
  const market = published?.market ?? marketplaceOf(loaded.library);
  // The names come from all bundles, so that a plugin is called the same in every view.
  const all = published?.plugins ?? pluginsOf(loaded.library.bundles);
  const plugins = scope ? all.filter((p) => p.bundle === scope.slug) : all;
  const addresses = pluginAddresses(base);
  const example = plugins[0]?.name;
  return (
    <section className="mx-auto max-w-4xl px-4 py-10" data-plugins={plugins.length}>
      <h1 className="text-3xl font-medium">{P.title}</h1>
      <p className="mt-2 text-okf-muted">{published ? t.releases.publicIntro : P.intro}</p>
      {scope && (
        <p className="mt-2 text-sm">
          <Link href={bundleAddress(scope.slug)} className="text-okf-accent hover:underline">
            {format(t.choice.inBundle, { name: scope.title })}
          </Link>{" "}
          <Link href={pluginsAddress()} className="text-okf-accent underline">
            {t.choice.all}
          </Link>
        </p>
      )}
      <PluginAccess plugins={all} base={base} t={t.pluginPage} />
      {plugins.length === 0 ? (
        <p className="mt-8 text-okf-muted">{published ? t.releases.empty : P.empty}</p>
      ) : (
        <>
          <h2 className="mt-10 text-xl font-medium">{P.agent}</h2>
          <p className="mt-2">
            {P.agentText}{" "}
            <a
              href={`${base}${PLUGINS_PATH}/${PLUGIN_FILES.install}`}
              className="text-okf-accent underline"
            >
              {`${addresses.page}/${PLUGIN_FILES.install}`}
            </a>
          </p>

          <h2 className="mt-10 text-xl font-medium">{P.claude}</h2>
          <p className="mt-2">{P.claudeText}</p>
          <Commands lines={claudeCommands(market, addresses, example)} />
          <p className="mt-3 text-sm text-okf-muted">{P.claudeAfter}</p>

          <h2 className="mt-10 text-xl font-medium">{P.codex}</h2>
          <p className="mt-2">{P.codexText}</p>
          <Commands lines={codexCommands(market, addresses)} />
          <p className="mt-3 text-sm text-okf-muted">{P.codexAfter}</p>

          <h2 className="mt-10 text-xl font-medium">{P.list}</h2>
          <p className="mt-2 text-sm text-okf-muted">
            {format(P.marketplace, { name: market.name })}{" "}
            <a href={addresses.archive} className="text-okf-accent underline">
              {published ? t.pluginPage.whole : P.downloadAll}
            </a>
          </p>
          <ul className="mt-4 space-y-6">
            {plugins.map((plugin) => (
              <li
                key={plugin.name}
                className="rounded-md border border-okf-line p-4"
                data-plugin={plugin.name}
              >
                <h3 className="font-medium text-okf-ink">
                  {published ? (
                    <Link
                      className="text-okf-accent underline"
                      href={`/plugins/${plugin.name}`}
                    >
                      {plugin.title}
                    </Link>
                  ) : (
                    plugin.title
                  )}{" "}
                  <code className="text-sm text-okf-muted">{plugin.name}</code>
                </h3>
                {published?.states.map((row) =>
                  row.id === plugin.name && row.state === "deprecated" ? (
                    <p key={row.id} className="text-sm">
                      {t.releases.deprecated} {row.successor}
                    </p>
                  ) : null,
                )}
                <p className="mt-1 text-sm">{pluginDescription(plugin)}</p>
                <p className="mt-1 text-sm text-okf-muted">
                  {format(P.version, { version: plugin.version })}
                  {" · "}
                  {plugin.page ? (
                    <Link
                      href={pageAddress(plugin.page.bundle, plugin.page.route)}
                      className="text-okf-accent hover:underline"
                    >
                      {format(P.fromPlugin, { bundle: plugin.bundleTitle })}
                    </Link>
                  ) : (
                    <Link
                      href={bundleAddress(plugin.bundle)}
                      className="text-okf-accent hover:underline"
                    >
                      {format(P.fromBundle, { bundle: plugin.bundleTitle })}
                    </Link>
                  )}
                  {" · "}
                  <a
                    href={base + pluginArchivePath(plugin.name)}
                    className="text-okf-accent hover:underline"
                  >
                    {P.download}
                  </a>
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {plugin.skills.map((skill) => (
                    <li key={skill.name} data-skill={skill.name}>
                      <Link
                        href={pageAddress(skill.bundle, skill.route)}
                        className="font-medium text-okf-accent hover:underline"
                      >
                        {skill.title}
                      </Link>{" "}
                      <code className="text-okf-muted">{skill.name}</code>
                      <br />
                      <span className="text-okf-muted">{skillDescription(skill)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
