import { establishAudience } from "@okfmono/okf-next/bundle-visibility";
import { PluginAccess } from "../../../components/plugin-access";
import { notFound } from "next/navigation";
import Link from "next/link";
import { pluginLanding } from "../../../lib/published-plugins";
import { bundleAddress, pageAddress } from "../../../lib/addresses";
import { getTexts } from "../../../i18n/server";
import { pluginDescription, skillDescription } from "@okfmono/okf-plugins/export";
import { PluginInstall, SharePlugin } from "../../../components/plugin-install";

export const dynamic = "force-dynamic";
const link = "text-okf-accent underline underline-offset-4";
export default async function PluginPage({ params }: { params: Promise<{ file: string }> }) {
  // A plugin of a bundle the reader may not see is not there for him.
  await establishAudience();
  const result = pluginLanding((await params).file);
  if (!result) notFound();
  const { plugin, descriptor: d, base, files } = result;
  const { t } = await getTexts();
  const l = t.pluginPage;
  const root = base + "/plugins/" + d.id;
  const source = plugin.page
    ? pageAddress(plugin.page.bundle, plugin.page.route)
    : bundleAddress(plugin.bundle);
  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-10 wrap-anywhere">
      <header className="space-y-4">
        <Link href="/plugins" className={link}>
          ← {t.plugins.title}
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium">{d.publisher}</span>
          <code className="rounded-md bg-okf-surface px-2 py-1">
            {d.id} · {d.version}
          </code>
          <span>
            {t.releases[d.state]}{" "}
            {d.successor && (
              <Link className={link} href={"/plugins/" + d.successor}>
                {d.successor}
              </Link>
            )}
          </span>
        </div>
        <h1 className="okf-title">{plugin.title}</h1>
        <p className="max-w-3xl">{pluginDescription(plugin)}</p>
        <p className="text-sm">
          {l.source} ·{" "}
          <Link className={link} href={source}>
            {plugin.bundleTitle}
          </Link>
        </p>
        <SharePlugin url={root} t={l} />
      </header>
      <PluginAccess plugins={[plugin]} base={base} t={l} />
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="text-xl font-semibold">{l.contents}</h2>
          <ul className="mt-3 divide-y divide-okf-line">
            {plugin.skills.map((s) => (
              <li key={s.name} className="space-y-1 py-4">
                <h3 className="font-mono text-sm font-semibold">{s.name}</h3>
                <p>{skillDescription(s)}</p>
              </li>
            ))}
          </ul>
          <details className="border-y border-okf-line py-4">
            <summary className="cursor-pointer font-medium">
              {l.files} ({files.length})
            </summary>
            {files.map((f) => (
              <details key={f.path} className="mt-3 text-sm">
                <summary className="cursor-pointer">
                  <code>{f.path}</code> · {f.bytes} B
                </summary>
                <pre
                  className="my-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-md bg-okf-code p-3 text-okf-code-ink"
                  tabIndex={0}
                >
                  {f.preview}
                </pre>
                {f.partial && <p>{l.partial}</p>}
              </details>
            ))}
          </details>
        </section>
        <PluginInstall d={d} t={l} />
      </div>
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">{l.archives}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(d.artifacts).map(([key, a]) => (
            <div key={key} className="min-w-0 space-y-2 rounded-okf border border-okf-line p-4">
              <h3 className="font-medium">{key === "plugin" ? l.plugin : l.single}</h3>
              <a className={link} href={a.url}>
                {a.url.split("/").pop()}
              </a>{" "}
              · {a.bytes} B
              <p className="text-sm">
                SHA-256 <code>{a.sha256}</code>
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span>{l.agents}</span>
          <a className={link} href={root + "/install.md"}>
            install.md
          </a>
          <a className={link} href={root + "/install.json"}>
            install.json
          </a>
        </div>
      </section>
    </article>
  );
}
