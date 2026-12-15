import type { Texts } from "../i18n/en";
import type { Plugin } from "@okfmono/okf-plugins/plugins";

/** Describe the whole download even when the displayed catalog is filtered. */
export function PluginAccess({
  plugins,
  base,
  t,
}: {
  plugins: Plugin[];
  base: string;
  t: Texts["pluginPage"];
}) {
  const live = plugins.flatMap((plugin) =>
    plugin.skills
      .filter((skill) => skill.mcp)
      .map((skill) => ({ name: plugin.name + "/" + skill.name, mode: skill.mcp! })),
  );
  if (!live.length) return null;
  return (
    <section className="my-5 space-y-3 rounded-okf border border-okf-line bg-okf-surface p-4 wrap-anywhere">
      <h2 className="font-semibold">{t.live}</h2>
      <ul>
        {live.map((skill) => (
          <li key={skill.name}>
            <code>{skill.name}</code> · {t[skill.mode]}
          </li>
        ))}
      </ul>
      {base.startsWith("https://") ? (
        <>
          <code>{base}/mcp</code>
          <p>{t.transfer}</p>
        </>
      ) : (
        <p>{t.invalid}</p>
      )}
      <p>{t.missing}</p>
    </section>
  );
}
