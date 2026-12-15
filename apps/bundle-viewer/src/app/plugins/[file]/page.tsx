import { notFound } from "next/navigation";
import Link from "next/link";
import { publishedPlugin } from "../../../lib/published-plugins";
import { getTexts } from "../../../i18n/server";
import { pluginDescription } from "@okfmono/okf-plugins/export";

export const dynamic = "force-dynamic";
export default async function PluginPage({ params }: { params: Promise<{ file: string }> }) {
  const result = publishedPlugin((await params).file);
  if (!result) notFound();
  const { plugin, descriptor: d, base } = result;
  const { t } = await getTexts();
  const root = base + "/plugins/" + d.id;
  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-10 wrap-anywhere">
      <Link href="/plugins" className="text-okf-accent underline">
        {t.plugins.title}
      </Link>
      <h1 className="okf-title">{plugin.title}</h1>
      <p>
        {d.publisher} ·{" "}
        <code>
          {d.id} {d.version}
        </code>{" "}
        · {t.releases[d.state]}{" "}
        {d.successor && (
          <Link className="underline" href={"/plugins/" + d.successor}>
            {d.successor}
          </Link>
        )}
      </p>
      <p>{pluginDescription(plugin)}</p>
      <ul className="list-disc ps-6">
        {d.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-4 text-okf-accent underline">
        <a href={root + "/install.md"}>install.md</a>
        <a href={root + "/install.json"}>install.json</a>
      </div>
      {Object.values(d.artifacts).map((a) => (
        <div key={a.url} className="rounded-md border border-okf-line p-4">
          <a className="text-okf-accent underline" href={a.url}>
            {a.url.split("/").pop()}
          </a>{" "}
          · {a.bytes} B
          <p className="mt-2 text-sm">
            SHA-256 <code>{a.sha256}</code>
          </p>
        </div>
      ))}
    </section>
  );
}
