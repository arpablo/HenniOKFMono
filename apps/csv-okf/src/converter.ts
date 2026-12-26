import path from "node:path";
import yaml from "js-yaml";
import { parseActor } from "@okfmono/okf/actor";
import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { STATUS_VALUES } from "@okfmono/okf/metadata";
import { slugify } from "@okfmono/okf/slug";
import { parseTimestamp } from "@okfmono/okf/timestamp";
import {
  type Converter,
  ProducerError,
  type SourceFiles,
} from "@okfmono/okf-producer/converter";
import { type Config, configOf, withColumns } from "./config.ts";
import { type Row, keyOf, parseTable } from "./table.ts";

/** The converter from a table in a CSV file to one bundle of OKF: a page per row. */

const OKF_VERSION = "0.3";
const NAME = "csv-okf";
const VERSION = "0.1.0";

/** The key that holds the cells of a row as they stand in the table. */
export const ORIGIN_KEY = "x-origin-properties";

type Report = (text: string) => void;

/** A row that becomes a page. */
type Page = Row & {
  title: string;
  /** Its path in the bundle. */
  file: string;
};

/** What a folder or a map lists. */
type Entry = { file: string; title: string; description: string | null };

const compare = new Intl.Collator("en", { numeric: true }).compare;
const byTitle = (a: { title: string }, b: { title: string }) => compare(a.title, b.title);
const isAddress = (text: string) => /^https?:\/\/[^\s<>]+$/i.test(text);
const withoutFraction = (iso: string) => iso.replace(/\.\d+Z$/, "Z");

/** Text of a cell in Markdown, where none of its characters means anything. */
const plain = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .replace(/[\\`*_[\]<>|~#&]/g, "\\$&")
    // A cell that starts like a list would become one.
    .replace(/^[-+]/, "\\$&")
    .replace(/^(\d+)([.)])/, "$1\\$2");

/** `last_reviewed` as `Last reviewed`. */
function labelOf(column: string): string {
  const words = column.replace(/[_\s]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function pageText(data: Record<string, unknown>, body: string): string {
  const block = yaml.dump(data, { schema: yaml.CORE_SCHEMA, lineWidth: -1, noRefs: true });
  return `---\n${block}---\n\n${body.trim()}\n`;
}

function hrefTo(from: string, to: string): string {
  return path.posix
    .relative(path.posix.dirname(from), to)
    .split("/")
    .map((part) =>
      encodeURIComponent(part).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`),
    )
    .join("/");
}

/** A name of a file or folder; a text without Latin letters keeps its own. */
const nameOf = (text: string) =>
  slugify(text) ||
  text
    .replace(/[\\/:*?"<>|\s.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

/** The first of some columns that has a value in a row. */
function firstOf(row: Row, columns: readonly string[]) {
  const column = columns.find((c) => row.cells[c] !== undefined);
  return column === undefined ? null : { column, value: row.cells[column] };
}

/** The CSV file of a source: the one that is named, else the only one. */
function tableFile(source: SourceFiles, config: Config): string {
  const { file } = config.table;
  if (file !== null) {
    if (source.has(file)) return file;
    throw new ProducerError(`The source holds no file ${file}.`);
  }
  const found = source.files.map((f) => f.path).filter((p) => /\.csv$/i.test(p));
  if (found.length === 1) return found[0];
  throw new ProducerError(
    found.length === 0
      ? "The source holds no CSV file."
      : `The source holds several CSV files (${found.join(", ")}). Name one as "file" under "table".`,
  );
}

/** Gives every page a path of its own. */
function pathGiver(): (folder: string, title: string) => { file: string; repeated: boolean } {
  const taken = new Set<string>();
  return (folder, title) => {
    const base = nameOf(title) || "page";
    // Both names have a meaning in OKF.
    const name = ["index", "log"].includes(base) ? `${base}-page` : base;
    const at = (n: number) => path.posix.join(folder, `${name}${n > 1 ? `-${n}` : ""}.md`);
    let n = 1;
    while (taken.has(at(n))) n++;
    taken.add(at(n));
    return { file: at(n), repeated: n > 1 };
  };
}

/** Turns the rows of one table into the front matter and text of pages. */
function rowConverter(context: {
  config: Config;
  titleColumn: string;
  pages: readonly Page[];
  columns: readonly string[];
  author: string;
  changedAt: string;
}) {
  const { config, titleColumn, pages, columns, author, changedAt } = context;
  const rules = config.provenance;
  const known = new Map<string, Page>();
  for (const p of pages) if (!known.has(keyOf(p.title))) known.set(keyOf(p.title), p);

  const listOf = (cell: string | undefined) =>
    (cell ?? "")
      .split(config.table.lists)
      .map((v) => v.trim())
      .filter(Boolean);
  /** All values of some columns. */
  const allOf = (row: Row, from: readonly string[]) =>
    from.flatMap((c) => listOf(row.cells[c]));

  const dateOf = (row: Row, from: readonly string[], report: Report): string | null => {
    const found = firstOf(row, from);
    if (!found) return null;
    const date = parseTimestamp(found.value);
    if (date.state === "instant") return withoutFraction(date.iso);
    report(`"${found.column}" holds "${found.value}", no date such as 2026-01-31`);
    return null;
  };

  const actorsOf = (row: Row, from: readonly string[], report: Report): string[] => {
    const found = firstOf(row, from);
    return listOf(found?.value).flatMap((name) => {
      const spelled = Object.keys(rules.actors).find((n) => keyOf(n) === keyOf(name));
      if (spelled !== undefined) return [rules.actors[spelled].trim()];
      if (parseActor(name).form !== "malformed") return [name];
      report(`"${name}" in "${found!.column}" is no actor; name one under provenance.actors`);
      return [];
    });
  };

  const descriptionOf = (row: Row) =>
    firstOf(row, config.description.columns)?.value.replace(/\s+/g, " ") ?? null;

  function typeOf(row: Row): string {
    const own = config.types.column === null ? undefined : row.cells[config.types.column];
    if (own === undefined) return config.types.default;
    const from = Object.keys(config.types.rename).find((t) => keyOf(t) === keyOf(own));
    return from === undefined ? own : config.types.rename[from].trim();
  }

  function provenanceOf(page: Page, report: Report): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const status = firstOf(page, rules.status);
    if (status) {
      const from = Object.keys(rules.statusMap).find((s) => keyOf(s) === keyOf(status.value));
      const value = from === undefined ? keyOf(status.value) : rules.statusMap[from];
      if ((STATUS_VALUES as readonly string[]).includes(value)) out.status = value;
      else report(`the status "${status.value}" has no place in provenance.statusMap`);
    }
    const successor = firstOf(page, rules.supersededBy);
    if (successor) {
      const to = known.get(keyOf(successor.value));
      if (out.status !== "deprecated") {
        report("names a successor, which counts only with the status deprecated");
      } else if (to) out.superseded_by = hrefTo(page.file, to.file);
      else if (isAddress(successor.value)) out.superseded_by = successor.value;
      else report(`"${successor.value}" in "${successor.column}" is no row of the table`);
    }
    out.generated = {
      by: actorsOf(page, rules.generatedBy, report)[0] ?? author,
      at: dateOf(page, config.modified, report) ?? changedAt,
    };
    const reviewers = actorsOf(page, rules.verifiedBy, report);
    if (reviewers.length > 0) {
      const at = dateOf(page, rules.verifiedAt, report);
      if (at) out.verified = reviewers.map((by) => ({ by, at }));
      else report("names who verified it without a date, so it does not count as verified");
    }
    const sources = allOf(page, rules.sources);
    if (sources.length > 0) out.sources = sources.map((resource) => ({ resource }));
    const stale = dateOf(page, rules.staleAfter, report);
    if (stale) out.stale_after = stale;
    return out;
  }

  const linked = new Set([...config.links, ...rules.supersededBy]);
  // Without a word on it, a cell that stands nowhere else on the page is a fact.
  const elsewhere = new Set([titleColumn, ...config.description.columns, ...config.body.text]);
  const facts = config.body.facts ?? columns.filter((c) => !elsewhere.has(c));

  function bodyOf(page: Page, report: Report): string {
    const texts = config.body.text.flatMap((c) => page.cells[c] ?? []);
    const lines = facts.flatMap((column) => {
      const cell = page.cells[column];
      if (cell === undefined) return [];
      const shown = (value: string) => (isAddress(value) ? `<${value}>` : plain(value));
      if (!linked.has(column)) return [`* **${plain(labelOf(column))}:** ${shown(cell)}`];
      const values = listOf(cell).map((value) => {
        const to = known.get(keyOf(value));
        if (to) return `[${plain(to.title)}](${hrefTo(page.file, to.file)})`;
        // A successor without a row was named with the provenance already.
        if (!isAddress(value) && !rules.supersededBy.includes(column)) {
          report(`"${value}" in "${column}" is no row of the table and stays text`);
        }
        return shown(value);
      });
      return [`* **${plain(labelOf(column))}:** ${values.join(", ")}`];
    });
    return [...texts, lines.join("\n")].filter(Boolean).join("\n\n");
  }

  return {
    descriptionOf,
    convert(page: Page, report: Report): string {
      const description = descriptionOf(page);
      const resource = firstOf(page, config.resource)?.value;
      const tags = new Map<string, string>();
      for (const t of allOf(page, config.tags)) {
        if (!tags.has(keyOf(t))) tags.set(keyOf(t), t);
      }
      const data = {
        type: typeOf(page),
        title: page.title,
        ...(description ? { description } : {}),
        ...(resource ? { resource } : {}),
        ...(tags.size > 0 ? { tags: [...tags.values()] } : {}),
        ...provenanceOf(page, report),
        [ORIGIN_KEY]: page.cells,
      };
      return pageText(data, bodyOf(page, report));
    },
  };
}

/** How many titles stand for a folder in the list above it. */
const NAMED = 5;

const listed = (from: string, entries: readonly Entry[]) =>
  entries
    .map(({ file, title, description }) => {
      const text = description ? ` - ${plain(description)}` : "";
      return `* [${plain(title)}](${hrefTo(from, file)})${text}`;
    })
    .join("\n");

export const csv: Converter = {
  name: NAME,
  version: VERSION,
  layout: "bundle",
  async convert(source, options) {
    const given = configOf(source);
    const tablePath = tableFile(source, given);
    const report = (text: string) => options.report(text, tablePath);
    const { columns, rows } = parseTable(source.text(tablePath), {
      delimiter: given.table.delimiter,
      report,
    });
    const config = withColumns(given, columns);
    const titleColumn = config.title ?? columns[0];
    const id = options.id ?? slugify(source.name);
    if (!id) {
      throw new ProducerError(`The folder "${source.name}" needs an --id for its address.`);
    }

    // The maps come first, so that no row takes their names.
    const give = pathGiver();
    const maps = config.maps.map((rule) => ({ ...rule, file: give("", rule.title).file }));
    const pages: Page[] = [];
    /** The folders by their name in the bundle; the first spelling counts. */
    const folders = new Map<string, { title: string; pages: Page[] }>();
    const top: Page[] = [];
    for (const row of rows) {
      const title = row.cells[titleColumn]?.replace(/\s+/g, " ");
      if (!title) {
        report(`line ${row.line} has nothing in "${titleColumn}" and was left out`);
        continue;
      }
      const spelled = config.folder === null ? undefined : row.cells[config.folder];
      const dir = spelled === undefined ? "" : nameOf(spelled);
      const { file, repeated } = give(dir, title);
      if (repeated) {
        report(`line ${row.line} repeats "${title}"; its page is ${file}`);
      }
      const page: Page = { ...row, title, file };
      pages.push(page);
      if (!dir) top.push(page);
      else {
        const folder = folders.get(dir) ?? { title: spelled!, pages: [] };
        folder.pages.push(page);
        folders.set(dir, folder);
      }
    }
    if (pages.length === 0) throw new ProducerError(`The table ${tablePath} has no rows.`);

    const changedAt = withoutFraction(
      source.files.find((f) => f.path === tablePath)!.changedAt,
    );
    const author = options.author ?? config.provenance.author ?? `${NAME}/${VERSION}`;
    const { convert, descriptionOf } = rowConverter({
      config,
      titleColumn,
      pages,
      columns,
      author,
      changedAt,
    });
    if (config.provenance.verifiedAt.length > 0 && config.modified.length === 0) {
      report(
        'no column says when a row changed, so a review older than the file does not count; name one as "modified"',
      );
    }

    const files: Record<string, string> = {};
    for (const page of pages) {
      files[page.file] = convert(page, (text) =>
        report(`line ${page.line} (${page.title}): ${text}`),
      );
    }
    const entryOf = (page: Page): Entry => ({ ...page, description: descriptionOf(page) });
    const sorted = (list: readonly Page[]) => list.map(entryOf).sort(byTitle);

    for (const map of maps) {
      const groups = new Map<string, { title: string; pages: Page[] }>();
      const rest: Page[] = [];
      for (const page of pages) {
        const value = page.cells[map.groupBy];
        if (value === undefined) {
          rest.push(page);
          continue;
        }
        const group = groups.get(keyOf(value)) ?? { title: value, pages: [] };
        group.pages.push(page);
        groups.set(keyOf(value), group);
      }
      const parts = [...groups.values()].sort(byTitle);
      if (rest.length > 0) {
        parts.push({ title: `Without ${labelOf(map.groupBy).toLowerCase()}`, pages: rest });
      }
      files[map.file] = pageText(
        {
          type: EXTENSION_TYPES.map,
          title: map.title,
          ...(map.description ? { description: map.description } : {}),
          generated: { by: author, at: changedAt },
        },
        parts
          .map((g) => `## ${plain(g.title)}\n\n${listed(map.file, sorted(g.pages))}`)
          .join("\n\n"),
      );
    }

    const inFolders = [...folders].sort(([, a], [, b]) => byTitle(a, b));
    for (const [dir, folder] of inFolders) {
      const index = `${dir}/index.md`;
      files[index] = `# ${plain(folder.title)}\n\n${listed(index, sorted(folder.pages))}\n`;
    }
    const entries: Entry[] = [
      ...maps,
      ...inFolders.map(([dir, folder]) => {
        const titles = sorted(folder.pages).map((p) => p.title);
        const more = titles.length - NAMED;
        const names = titles.slice(0, NAMED).join(", ");
        return {
          file: `${dir}/index.md`,
          title: folder.title,
          description: more > 0 ? `${names} and ${more} more` : names,
        };
      }),
      ...sorted(top),
    ];
    const { title, description } = config.bundle;
    const root = {
      okf_version: OKF_VERSION,
      title: options.title ?? title ?? source.name,
      ...(description ? { description } : {}),
    };
    files["index.md"] = pageText(root, listed("index.md", entries));
    return [{ id, files, changedAt }];
  },
};
