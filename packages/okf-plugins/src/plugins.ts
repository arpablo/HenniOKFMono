import path from "node:path";
import { slugify } from "@okfmono/okf/slug";
import { pageRelations } from "@okfmono/okf-index/profile";
import {
  type BundleRow,
  type PageRow,
  edgesFrom,
  getPage,
  listPages,
} from "@okfmono/okf-index/read";

/**
 * The plugins of the bundles in the index. The `type` of a concept decides:
 * a concept of the type `OKF-Skill` is a skill, a concept of the type
 * `OKF-Plugin` is a plugin. No profile is needed.
 *
 * - A bundle with at least one skill gives one plugin with every skill of
 *   the bundle, named after the slug of the bundle.
 * - Every plugin concept with at least one skill gives a plugin of its own,
 *   named `<slug>-<file name>`. Its skills are the skills its body links,
 *   and those it names with the relation `contains` of the OKF Structured
 *   Concept Profile, which may live in other bundles.
 * - A skill takes along the concepts its body links, and those it names
 *   with the relation `requires` of the profile, as references. Maps,
 *   skills and plugins are no references.
 *
 * This module only reads the index. `export.ts` makes the files.
 */

/** A page that goes into a plugin: a skill, a reference or the plugin concept itself. */
export type PluginPage = {
  bundle: string;
  pageId: string;
  route: string;
  file: string;
  title: string;
  description: string | null;
  /** The concept id as written, or null. */
  id: string | null;
  revision: number;
  lang: string | null;
};

/** A reference of a skill, with the name of its file in the plugin, without `.md`. */
export type PluginReference = PluginPage & { name: string };

export type PluginSkill = PluginPage & {
  /** The name of the skill in the plugin: its directory, and `name` of its `SKILL.md`. */
  name: string;
  /** Missing for offline skills, including releases made before this field existed. */
  mcp?: "optional" | "required" | "invalid";
  references: PluginReference[];
};

export type PluginKind = "bundle" | "concept";

export type Plugin = {
  /** The name under which an agent installs it; unique among the plugins it was listed with. */
  name: string;
  /** `bundle`: every skill of a bundle. `concept`: the skills of a plugin concept. */
  kind: PluginKind;
  bundle: string;
  bundleTitle: string;
  title: string;
  description: string | null;
  /** The plugin concept; null for the plugin of a bundle. */
  page: PluginPage | null;
  /** `<revision>.<number of skills>.<sum of the revisions of the skills>`. */
  version: string;
  skills: PluginSkill[];
};

/** The longest name of a skill or plugin. */
export const NAME_LENGTH = 64;

const pluginPage = (p: PageRow): PluginPage => ({
  bundle: p.bundle,
  pageId: p.pageId,
  route: p.route,
  file: p.file,
  title: p.title,
  description: p.description,
  id: p.scp?.id ?? null,
  revision: p.scp?.revision ?? 1,
  lang: p.scp?.lang ?? null,
});

/** A name from the file of a page: its file name, or its directory for an `index.md`. */
export function nameOfFile(file: string): string {
  const base = path.posix.basename(file, ".md");
  const dir = path.posix.basename(path.posix.dirname(file));
  const raw = base === "index" && dir !== "." ? dir : base;
  return slugify(raw, NAME_LENGTH) || "page";
}

/** Gives every entry a name of its own: the second `a` becomes `a-2`. */
function unique<T>(items: readonly T[], nameOf: (item: T) => string): (T & { name: string })[] {
  const taken = new Set<string>();
  return items.map((item) => {
    const wanted = nameOf(item);
    let name = wanted;
    for (let n = 2; taken.has(name); n++) {
      const suffix = `-${n}`;
      name = `${wanted.slice(0, NAME_LENGTH - suffix.length)}${suffix}`;
    }
    taken.add(name);
    return { ...item, name };
  });
}

/**
 * The pages a page names: the concepts of its bundle that its body links,
 * in the order of the index, then the targets of a relation of the profile
 * in the direction of the vocabulary. Each page once.
 */
function namedBy(
  page: PageRow,
  relation: "contains" | "requires",
  relations: typeof pageRelations,
): PageRow[] {
  const out: PageRow[] = [];
  const add = (target: PageRow | null) => {
    if (!target || (target.bundle === page.bundle && target.pageId === page.pageId)) return;
    if (!out.some((p) => p.bundle === target.bundle && p.pageId === target.pageId))
      out.push(target);
  };
  for (const e of edgesFrom(page.bundle, page.pageId)) {
    if (e.kind === "link") add(getPage(page.bundle, e.to));
  }
  for (const r of relations(page.bundle, page.pageId)) {
    if (r.type !== relation || r.inverse || r.target.kind !== "page") continue;
    add(getPage(r.target.bundle, r.target.pageId));
  }
  return out;
}

function retrieval(page: PageRow): PluginSkill["mcp"] {
  const value = page.frontMatter?.["x-okf-mcp"];
  if (value === undefined || value === "required" || value === "optional") return value;
  return "invalid";
}

function skillsOf(pages: readonly PageRow[], relations: typeof pageRelations): PluginSkill[] {
  const named = unique(pages.map(pluginPage), (p) => nameOfFile(p.file));
  return named.map((skill, i) => ({
    ...skill,
    mcp: retrieval(pages[i]),
    references: unique(
      namedBy(pages[i], "requires", relations)
        .filter((p) => p.kind === "concept" && p.extension === null)
        .map(pluginPage),
      (p) => nameOfFile(p.file),
    ),
  }));
}

const versionOf = (revision: number, skills: readonly PluginSkill[]) =>
  `${revision}.${skills.length}.${skills.reduce((sum, s) => sum + s.revision, 0)}`;

/** The plugins of one bundle: that of the bundle first, then one per plugin concept by file. */
export function pluginsOfBundle(bundle: BundleRow): Plugin[] {
  return pluginCandidates(bundle).filter((p) => p.skills.length > 0);
}

/** Retain empty concepts so release review can explain unresolved dependencies. */
export function pluginCandidates(
  bundle: BundleRow,
  relations: typeof pageRelations = pageRelations,
): Plugin[] {
  const pages = listPages(bundle.slug);
  const out: Plugin[] = [];
  const own = skillsOf(
    pages.filter((p) => p.extension === "skill"),
    relations,
  );
  if (own.length > 0) {
    out.push({
      name: bundle.slug.slice(0, NAME_LENGTH),
      kind: "bundle",
      bundle: bundle.slug,
      bundleTitle: bundle.title,
      title: bundle.title,
      description: bundle.description,
      page: null,
      version: versionOf(1, own),
      skills: own,
    });
  }
  for (const page of pages.filter((p) => p.extension === "plugin")) {
    const skills = skillsOf(
      namedBy(page, "contains", relations).filter((p) => p.extension === "skill"),
      relations,
    );
    const concept = pluginPage(page);
    out.push({
      name: `${bundle.slug}-${nameOfFile(page.file)}`.slice(0, NAME_LENGTH).replace(/-+$/, ""),
      kind: "concept",
      bundle: bundle.slug,
      bundleTitle: bundle.title,
      title: page.title,
      description: page.description,
      page: concept,
      version: versionOf(concept.revision, skills),
      skills,
    });
  }
  return out;
}

/** The plugins of several bundles, in their order, each with a name of its own. */
export function pluginsOf(bundles: readonly BundleRow[]): Plugin[] {
  return unique(bundles.flatMap(pluginsOfBundle), (p) => p.name);
}
