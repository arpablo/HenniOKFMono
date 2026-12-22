import type { PluginSkill } from "@okfmono/okf-plugins/plugins";
import { PLUGIN_FILES } from "@okfmono/okf-next/paths";
import { pluginAddresses } from "@okfmono/okf-next/plugins-route";
import { publishedList, resolvePublished } from "./published-plugins";
import { releaseOrigin } from "./release-admin";
import { releaseFile, releaseTexts } from "./release-store";

/**
 * The skills of the approved plugins for a client that takes skills over MCP
 * (`io.modelcontextprotocol/skills`): the same files as in the archives, below
 * `plugins/<plugin>/<skill>/`. An agent so needs no plugin.
 *
 * Only what an admin approved is served, never the page as it is now. A plugin
 * marked as deprecated is left out, since its successor is there. A skill that
 * stands in several plugins, as in that of its bundle and in that of a plugin
 * concept, is served once, from the plugin approved last. A skill is left out
 * where its bundle, or that of a reference, is hidden from the reader. The
 * other skills of its plugin stay, unlike in the downloads, where the plugin is
 * one archive.
 */

type SkillFiles = Readonly<Record<string, string>>;

const NONE: SkillFiles = {};
/** The sets kept at the same time: one per group of readers that sees other bundles. */
const KEPT = 8;
const kept = new Map<string, SkillFiles>();

const pageKey = (s: PluginSkill) => `${s.bundle}/${s.pageId}`;

/** The files by path; the same object until an approval or the reader's bundles change. */
export function publishedSkills(): SkillFiles {
  const files = resolvePublished((db, view, base) => {
    const hidden = new Map(
      view.rows.map((r) => [
        r.id,
        [...view.sources.get(r.id)!].filter((b) => !view.sees([b])).map(([slug]) => slug),
      ]),
    );
    const key = JSON.stringify([releaseFile(), base, view.revision, [...hidden]]);
    const known = kept.get(key);
    if (known) return known;

    const plugins = new Map(view.plugins.map((p) => [p.name, p]));
    const served = new Set<string>();
    const out: Record<string, string> = {};
    const rows = view.rows.filter((r) => r.state === "published").sort((a, b) => b.seq - a.seq);
    for (const row of rows) {
      const skills = (plugins.get(row.id)?.skills ?? []).filter(
        (s) =>
          !served.has(pageKey(s)) &&
          ![s, ...s.references].some((p) => hidden.get(row.id)!.includes(p.bundle)),
      );
      if (skills.length === 0) continue;
      const texts = Object.entries(releaseTexts(db, row.id, row.version, row.pluginHash));
      for (const skill of skills) {
        served.add(pageKey(skill));
        const root = `skills/${skill.name}/`;
        for (const [file, text] of texts) {
          if (file.startsWith(root)) {
            out[`plugins/${row.id}/${skill.name}/${file.slice(root.length)}`] = text;
          }
        }
      }
    }
    if (kept.size >= KEPT) kept.delete(kept.keys().next().value!);
    kept.set(key, out);
    return out;
  }, "bundle");
  return files ?? NONE;
}

/** The address of the instructions for installing plugins, while the reader sees a plugin and a skill. */
export function publishedSkillsUrl(): string | null {
  const base = releaseOrigin();
  return base && publishedList()?.plugins.length && Object.keys(publishedSkills()).length > 0
    ? `${pluginAddresses(base).page}/${PLUGIN_FILES.install}`
    : null;
}
