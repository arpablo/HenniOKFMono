import type Database from "better-sqlite3";
import { EXTENSION_TYPES, extensionType } from "@okfmono/okf/extension-types";
import {
  ALIASES_KEY,
  type TermKind,
  definedKind,
  readAliases,
  termKey,
} from "@okfmono/okf/vocabulary";
import { extensionOn, openIndex } from "./read.ts";
import { type ScopedBundle, currentScope, hiddenIn } from "./scope.ts";
import type { TagFilter } from "./tag-model.ts";

/**
 * The vocabulary: which types and tags mean the same, from the definitions of
 * `@okfmono/okf/vocabulary` in the index. Two kinds of definitions count.
 *
 * - The **shared vocabulary** is one bundle the application names through
 *   `configureVocabulary()`. Its definitions count for every bundle, except
 *   those the application exempts.
 * - The definitions of any other bundle count for that bundle alone. Where the
 *   shared vocabulary knows the same name, it wins.
 *
 * A type or tag then stands for the name of its definition, also where a page
 * writes an alias: the clouds, the pages of a type or tag and the filters of
 * the search compare these names. What a page says itself is never changed.
 *
 * A definition in a bundle the reader does not see counts for nothing, so
 * that neither its text nor its aliases reach that reader. While the extension
 * `vocabulary` is off, there are no definitions.
 */

/** Which bundles the shared vocabulary comes from and reaches. */
export type VocabularyChoice = {
  /** Whether a bundle is the shared vocabulary. */
  shared: (bundle: ScopedBundle) => boolean;
  /** Whether a bundle is left out of it. */
  exempt: (bundle: ScopedBundle) => boolean;
};

const KEY = Symbol.for("okfmono.index.vocabulary");
const slot = globalThis as unknown as Record<
  symbol,
  (() => VocabularyChoice | null) | undefined
>;

/** Names what gives the choice at every question; null forgets it, and nothing is shared. */
export function configureVocabulary(provider: (() => VocabularyChoice | null) | null): void {
  slot[KEY] = provider ?? undefined;
}

/** The definition of a type or tag. */
export type Definition = {
  kind: TermKind;
  /** The name that stands for the type or tag; a tag as `normalizeTag()` writes it. */
  name: string;
  aliases: string[];
  description: string | null;
  bundle: string;
  bundleTitle: string;
  pageId: string;
  route: string;
  /** Whether it comes from the shared vocabulary. */
  shared: boolean;
};

type Stored = Omit<Definition, "shared">;
type Known = { definitions: Stored[]; bundles: ScopedBundle[] };

/** The definitions of an index, which never changes once open. */
const KNOWN = Symbol.for("okfmono.index.vocabulary.known");
const known = ((globalThis as unknown as Record<symbol, unknown>)[KNOWN] ??=
  new WeakMap()) as WeakMap<Database.Database, Known>;

/** Every definition of the index, also of a hidden bundle; the caller leaves those out. */
function stored(db: Database.Database): Known {
  let found = known.get(db);
  if (found) return found;
  const types = [EXTENSION_TYPES.typedef, EXTENSION_TYPES.tagdef].map((t) => t.toLowerCase());
  const rows = db
    .prepare(
      `SELECT p.bundle, p.page_id AS pageId, p.route, p.title, p.type, p.description,
              p.front_matter AS frontMatter, b.title AS bundleTitle
       FROM main.page p JOIN main.bundle b ON b.slug = p.bundle
       WHERE p.kind = 'concept' AND lower(trim(p.type)) IN (?, ?)
       ORDER BY p.bundle, p.file`,
    )
    .all(...types) as Array<
    Pick<Stored, "bundle" | "pageId" | "route" | "description" | "bundleTitle"> & {
      title: string;
      type: string;
      frontMatter: string | null;
    }
  >;
  const definitions = rows.flatMap((r): Stored[] => {
    const kind = definedKind(r.type);
    if (!kind) return [];
    const name = nameOf(kind, r.title);
    if (!name) return [];
    const data = r.frontMatter ? (JSON.parse(r.frontMatter) as Record<string, unknown>) : {};
    return [
      {
        kind,
        name,
        aliases: readAliases(data[ALIASES_KEY], name).map((a) => nameOf(kind, a)),
        description: r.description,
        bundle: r.bundle,
        bundleTitle: r.bundleTitle,
        pageId: r.pageId,
        route: r.route,
      },
    ];
  });
  const bundles = db
    .prepare("SELECT slug, directory FROM main.bundle ORDER BY position, slug")
    .all() as ScopedBundle[];
  found = { definitions, bundles };
  known.set(db, found);
  return found;
}

/** A type keeps its spelling, a tag is written as every tag is. */
const nameOf = (kind: TermKind, raw: string) =>
  kind === "tag" ? termKey(raw) : raw.trim().replace(/\s+/g, " ");

/** Definitions by the names and aliases they answer to; a name comes before an alias. */
type Names = Record<TermKind, Map<string, Definition>>;

function namesOf(definitions: readonly Definition[]): Names {
  const names: Names = { type: new Map(), tag: new Map() };
  const add = (d: Definition, name: string) => {
    const key = termKey(name);
    if (!names[d.kind].has(key)) names[d.kind].set(key, d);
  };
  for (const d of definitions) add(d, d.name);
  for (const d of definitions) for (const a of d.aliases) add(d, a);
  return names;
}

const inFilter = (bundle: string, filter: TagFilter) =>
  (!filter.bundle || bundle === filter.bundle) &&
  (!filter.bundles || filter.bundles.has(bundle));

/** The vocabulary as one reader sees it at one moment; ask for it once per question. */
export class Vocabulary {
  /** Every definition the reader sees, by bundle and file. */
  readonly definitions: readonly Definition[];
  /** The slug of the shared vocabulary; null without one, or for a reader who does not see it. */
  readonly shared: string | null;
  private readonly sharedNames: Names;
  private readonly ownNames = new Map<string, Names>();
  private readonly exempt: ReadonlySet<string>;

  constructor(
    definitions: readonly Stored[],
    shared: string | null,
    exempt: ReadonlySet<string>,
  ) {
    this.shared = shared;
    this.exempt = exempt;
    this.definitions = definitions.map((d) => ({ ...d, shared: d.bundle === shared }));
    this.sharedNames = namesOf(this.definitions.filter((d) => d.shared));
    const own = new Map<string, Definition[]>();
    for (const d of this.definitions) {
      if (!d.shared) own.set(d.bundle, [...(own.get(d.bundle) ?? []), d]);
    }
    for (const [bundle, list] of own) this.ownNames.set(bundle, namesOf(list));
  }

  /** Whether the shared vocabulary counts for a bundle. */
  sharedFor(bundle: string): boolean {
    return this.shared !== null && !this.exempt.has(bundle);
  }

  /** The definition of a type or tag as a page of the bundle writes it, or null. */
  definitionOf(kind: TermKind, raw: string, bundle: string): Definition | null {
    if (this.definitions.length === 0) return null;
    const key = termKey(raw);
    const shared = this.sharedFor(bundle) ? this.sharedNames[kind] : null;
    const own = this.ownNames.get(bundle)?.[kind].get(key);
    return shared?.get(key) ?? (own && (shared?.get(termKey(own.name)) ?? own)) ?? null;
  }

  /** The name that stands for a type or tag as a page of the bundle writes it. */
  nameOf(kind: TermKind, raw: string, bundle: string): string {
    return this.definitionOf(kind, raw, bundle)?.name ?? (kind === "tag" ? termKey(raw) : raw);
  }

  /**
   * The name a reader or an agent means who asks for a type or tag under a
   * filter. A name pages of the filter stand under is taken as it is, so that
   * a bundle that is exempt can use a word another one takes for an alias.
   * Otherwise an alias leads to the name of its definition.
   */
  asked(kind: TermKind, raw: string, filter: TagFilter = {}): string {
    const written = kind === "tag" ? termKey(raw) : raw;
    if (this.definitions.length === 0) return written;
    const key = termKey(raw);
    const candidates = [
      ...(this.shared !== null && !(filter.bundle && this.exempt.has(filter.bundle))
        ? [this.sharedNames[kind].get(key)]
        : []),
      ...[...this.ownNames.keys()]
        .filter((bundle) => inFilter(bundle, filter))
        .map((bundle) => this.definitionOf(kind, raw, bundle)),
    ].filter((d) => d !== undefined && d !== null);
    if (candidates.length === 0) return written;
    if (candidates[0].name === written || this.used(kind, written, filter)) return written;
    return candidates[0].name;
  }

  /** Whether a page under the filter stands under exactly this name. */
  private used(kind: TermKind, name: string, filter: TagFilter): boolean {
    const db = openIndex();
    if (!db) return false;
    const rows = db
      .prepare(
        kind === "type"
          ? "SELECT DISTINCT bundle, type AS raw FROM page WHERE kind = 'concept' AND type IS NOT NULL"
          : "SELECT DISTINCT page.bundle AS bundle, t.value AS raw FROM page, json_each(page.tags) t",
      )
      .all() as { bundle: string; raw: string }[];
    return rows.some(
      (r) => inFilter(r.bundle, filter) && this.nameOf(kind, String(r.raw), r.bundle) === name,
    );
  }

  /**
   * The definitions that explain a name under a filter: that of the shared
   * vocabulary first, then those of single bundles that count there. An alias
   * is no such name: it may be the word of an exempt bundle for something else.
   */
  explain(kind: TermKind, name: string, filter: TagFilter = {}): Definition[] {
    const key = termKey(name);
    const found: Definition[] = [];
    const shared = this.sharedNames[kind].get(key);
    if (
      shared &&
      termKey(shared.name) === key &&
      !(filter.bundle && this.exempt.has(filter.bundle))
    )
      found.push(shared);
    for (const [bundle, names] of this.ownNames) {
      if (!inFilter(bundle, filter)) continue;
      const own = names[kind].get(key);
      if (own && termKey(own.name) === key && this.definitionOf(kind, name, bundle) === own)
        found.push(own);
    }
    return found;
  }

  /** The one definition of a name under a filter; null for none, and where bundles differ. */
  single(kind: TermKind, name: string, filter: TagFilter = {}): Definition | null {
    const found = this.explain(kind, name, filter);
    return found.length === 1 ? found[0] : null;
  }

  /** The names and aliases of the shared definition a word is a name of; empty for any other word. */
  synonyms(kind: TermKind, word: string): string[] {
    const d = this.sharedNames[kind].get(termKey(word));
    return d ? [d.name, ...d.aliases] : [];
  }
}

const NONE = new Vocabulary([], null, new Set());

/** The vocabulary for the reader at hand; an empty one without an index or without definitions. */
export function vocabulary(): Vocabulary {
  const db = openIndex();
  if (!db || !extensionOn("vocabulary")) return NONE;
  const { definitions, bundles } = stored(db);
  if (definitions.length === 0) return NONE;
  const hidden = new Set(hiddenIn(db, currentScope()).map((b) => b.slug));
  const choice = slot[KEY]?.() ?? null;
  const shared = choice ? (bundles.find((b) => choice.shared(b))?.slug ?? null) : null;
  return new Vocabulary(
    definitions.filter((d) => !hidden.has(d.bundle)),
    shared !== null && !hidden.has(shared) ? shared : null,
    new Set(choice ? bundles.filter((b) => choice.exempt(b)).map((b) => b.slug) : []),
  );
}

/** A type or tag as the pages use it: its name, how many pages, in which bundles. */
export type UsedTerm = { kind: TermKind; name: string; count: number; bundles: string[] };

/** What stands in the way of one vocabulary for all bundles. */
export type VocabularyReport = {
  /** Definitions of single bundles that the shared vocabulary overrules, and how they differ. */
  overruled: Array<{
    own: Definition;
    by: Definition;
    description: boolean;
    /** The aliases of the bundle that the shared definition does not know. */
    aliases: string[];
  }>;
  /** Names several bundles define on their own, each with its definitions. */
  several: Definition[][];
  /** Types and tags without a definition, those of most bundles first. */
  undefined: UsedTerm[];
  /** How many types and tags in use have a definition, and how many there are. */
  counts: Record<TermKind, { defined: number; total: number }>;
};

/** Compares the definitions with each other and with what the pages use, for the reader at hand. */
export function vocabularyReport(locale = "en"): VocabularyReport {
  const v = vocabulary();
  const report: VocabularyReport = {
    overruled: [],
    several: [],
    undefined: [],
    counts: { type: { defined: 0, total: 0 }, tag: { defined: 0, total: 0 } },
  };
  const alone = new Map<string, Definition[]>();
  for (const own of v.definitions) {
    if (own.shared) continue;
    const by = v.definitionOf(own.kind, own.name, own.bundle);
    if (by && by.shared) {
      const same = new Set(v.synonyms(own.kind, by.name).map(termKey));
      report.overruled.push({
        own,
        by,
        description: (own.description ?? "").trim() !== (by.description ?? "").trim(),
        aliases: own.aliases.filter((a) => !same.has(termKey(a))),
      });
    } else {
      const key = `${own.kind}:${termKey(own.name)}`;
      alone.set(key, [...(alone.get(key) ?? []), own]);
    }
  }
  report.several = [...alone.values()].filter((l) => new Set(l.map((d) => d.bundle)).size > 1);

  const used = new Map<string, UsedTerm & { defined: boolean }>();
  const add = (kind: TermKind, raw: string, bundle: string, pages: number) => {
    if (!raw.trim() || (kind === "type" && extensionType(raw))) return;
    const definition = v.definitionOf(kind, raw, bundle);
    const name = definition?.name ?? v.nameOf(kind, raw, bundle);
    // What one bundle defines and another only uses still lacks a definition there.
    const key = `${kind}:${name}:${definition ? 1 : 0}`;
    const term = used.get(key) ?? {
      kind,
      name,
      count: 0,
      bundles: [],
      defined: definition !== null,
    };
    term.count += pages;
    if (!term.bundles.includes(bundle)) term.bundles.push(bundle);
    used.set(key, term);
  };
  const db = openIndex();
  for (const r of (db
    ?.prepare(
      `SELECT bundle, type AS raw, count(*) AS pages FROM page
       WHERE kind = 'concept' AND type IS NOT NULL GROUP BY bundle, type`,
    )
    .all() ?? []) as { bundle: string; raw: string; pages: number }[]) {
    add("type", r.raw, r.bundle, r.pages);
  }
  for (const r of (db
    ?.prepare(
      `SELECT page.bundle AS bundle, t.value AS raw, count(DISTINCT page.page_id) AS pages
       FROM page, json_each(page.tags) t GROUP BY page.bundle, t.value`,
    )
    .all() ?? []) as { bundle: string; raw: string; pages: number }[]) {
    add("tag", String(r.raw), r.bundle, r.pages);
  }
  for (const { defined, ...term } of used.values()) {
    report.counts[term.kind].total++;
    if (defined) report.counts[term.kind].defined++;
    else report.undefined.push(term);
  }
  report.undefined.sort(
    (a, b) =>
      b.bundles.length - a.bundles.length ||
      b.count - a.count ||
      a.name.localeCompare(b.name, locale),
  );
  return report;
}
