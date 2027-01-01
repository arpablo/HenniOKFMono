import type Database from "better-sqlite3";
import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { type Finding, type OwnCode, type OwnRule, ownCode } from "@okfmono/okf/findings";
import {
  RULE_KEY,
  type RuleBlock,
  type RuledPage,
  readRule,
  ruleConcerns,
  unmetConditions,
} from "@okfmono/okf/rule-pages";
import {
  type PageRow,
  extensionOn,
  getBundle,
  listBundles,
  listPages,
  openIndex,
} from "./read.ts";
import { type ScopedBundle } from "./scope.ts";
import { vocabulary } from "./vocabulary.ts";

/**
 * The rules bundles state themselves, in pages of the type `OKF-Rule`, and
 * their findings. A rule counts for the bundle its page is in. The application
 * may name one bundle through `configureRules()` whose rules count for every
 * other one too, except those it exempts. The findings
 * are computed whenever an application asks for them and are not stored, as
 * `stale` is not. They never decide conformance, whatever their severity.
 *
 * `for.type`, `for.tag` and `links-to` also reach the other names the
 * vocabulary knows. Shared rules in a bundle the reader does not see count for
 * nothing for that reader, unless the application says `unseen`. While the extension `rules` is off, there are none.
 */

/** Which bundle the shared rules come from and which bundles they reach. */
export type RulesChoice = {
  /** Whether a bundle holds the shared rules. */
  shared: (bundle: ScopedBundle) => boolean;
  /** Whether a bundle is left out of them. */
  exempt: (bundle: ScopedBundle) => boolean;
  /** Whether they also count for a reader whose lists leave that bundle out. */
  unseen?: boolean;
};

const KEY = Symbol.for("okfmono.index.rule-pages");
const slot = globalThis as unknown as Record<symbol, (() => RulesChoice | null) | undefined>;

/** Names what gives the choice at every question; null forgets it, and nothing is shared. */
export function configureRules(provider: (() => RulesChoice | null) | null): void {
  slot[KEY] = provider ?? undefined;
}

/** A rule of a bundle with the page that states it. */
export type StatedRule = OwnRule & {
  code: OwnCode;
  /** The text of its findings. */
  text: string;
  block: RuleBlock;
};

/** The rules of an index by bundle; the file of an index never changes once open. */
const KNOWN = Symbol.for("okfmono.index.rule-pages.known");
const known = ((globalThis as unknown as Record<symbol, unknown>)[KNOWN] ??=
  new WeakMap()) as WeakMap<Database.Database, Map<string, StatedRule[]>>;

function stored(db: Database.Database): Map<string, StatedRule[]> {
  let found = known.get(db);
  if (found) return found;
  found = new Map();
  const rows = db
    .prepare(
      `SELECT bundle, route, title, description, front_matter AS frontMatter FROM main.page
       WHERE kind = 'concept' AND lower(trim(type)) = ? ORDER BY bundle, file`,
    )
    .all(EXTENSION_TYPES.rule.toLowerCase()) as {
    bundle: string;
    route: string;
    title: string;
    description: string | null;
    frontMatter: string | null;
  }[];
  for (const r of rows) {
    const data = r.frontMatter ? (JSON.parse(r.frontMatter) as Record<string, unknown>) : {};
    const { rule } = readRule(data[RULE_KEY]);
    if (!rule) continue;
    const list = found.get(r.bundle) ?? [];
    list.push({
      code: ownCode(r.bundle, r.route),
      bundle: r.bundle,
      route: r.route,
      title: r.title,
      text: r.description?.trim() || r.title,
      block: rule,
    });
    found.set(r.bundle, list);
  }
  known.set(db, found);
  return found;
}

/** Every rule of the bundles the reader at hand sees, by bundle and file; a faulty one is left out. */
export function statedRules(): StatedRule[] {
  const db = openIndex();
  if (!db || !extensionOn("rules")) return [];
  const rules = stored(db);
  return rules.size === 0
    ? []
    : listBundles()
        .filter((b) => rules.has(b.slug))
        .flatMap((b) => rules.get(b.slug)!);
}

/**
 * The rules that count for a bundle, for the reader at hand: the shared ones
 * first, then its own. A faulty one is left out.
 */
export function rulesFor(slug: string): StatedRule[] {
  const db = openIndex();
  if (!db || !extensionOn("rules")) return [];
  const rules = stored(db);
  const bundle = rules.size > 0 ? getBundle(slug) : null;
  if (!bundle) return [];
  const own = rules.get(slug) ?? [];
  const choice = slot[KEY]?.() ?? null;
  if (!choice || choice.exempt(bundle) || choice.shared(bundle)) return own;
  const all = choice.unseen
    ? (db.prepare("SELECT slug, directory FROM main.bundle").all() as ScopedBundle[])
    : listBundles();
  const shared = all.find((b) => rules.has(b.slug) && choice.shared(b));
  return shared ? [...rules.get(shared.slug)!, ...own] : own;
}

/** The types of the concepts each concept of a bundle links to, by its page id. */
function linkedTypes(slug: string, pageId?: string): Map<string, string[]> {
  const found = new Map<string, string[]>();
  const rows = (openIndex()
    ?.prepare(
      `SELECT DISTINCT e.from_page AS page, p.type AS type
       FROM edge e JOIN page p ON p.bundle = e.bundle AND p.page_id = e.to_page
       WHERE e.bundle = ? AND e.kind = 'link' AND p.type IS NOT NULL
         ${pageId === undefined ? "" : "AND e.from_page = ?"}`,
    )
    .all(...(pageId === undefined ? [slug] : [slug, pageId])) ?? []) as {
    page: string;
    type: string;
  }[];
  for (const r of rows) found.set(r.page, [...(found.get(r.page) ?? []), r.type]);
  return found;
}

/** What the rules of a bundle find on its concepts, or on one of them. */
export function ownFindings(slug: string, page?: PageRow): Finding[] {
  const rules = rulesFor(slug);
  if (rules.length === 0) return [];
  const bundle = getBundle(slug)!;
  const names = vocabulary();
  const nameOf = (kind: "type" | "tag", raw: string) => names.nameOf(kind, raw, slug);
  const links = rules.some((r) => r.block.require.some((c) => "linksTo" in c))
    ? linkedTypes(slug, page?.pageId)
    : null;
  const pages = (page ? [page] : listPages(slug, "concept")).filter(
    (p) => p.kind === "concept",
  );
  return pages.flatMap((p) => {
    const ruled: RuledPage = {
      file: p.file,
      type: p.type,
      tags: p.tags,
      frontMatter: p.frontMatter,
      linkedTypes: links?.get(p.pageId) ?? [],
    };
    return rules.flatMap((r): Finding[] => {
      if (!ruleConcerns(r.block, ruled, nameOf)) return [];
      const unmet = unmetConditions(r.block, ruled, nameOf);
      if (unmet.length === 0) return [];
      return [
        {
          code: r.code,
          severity: r.block.severity,
          bundle: slug,
          scope: bundle.directory,
          file: p.file,
          line: null,
          text: `${r.text} (${unmet.join("; ")})`,
          own: { title: r.title, bundle: r.bundle, route: r.route },
        },
      ];
    });
  });
}
