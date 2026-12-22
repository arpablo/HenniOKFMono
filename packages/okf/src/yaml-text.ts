import yaml from "js-yaml";
import { parseFrontMatter } from "./front-matter.ts";

/**
 * The front matter as text, not as values: its top-level keys with the lines
 * they take, and the one change the application makes to a page it accepts,
 * appending a `verified` event. Every
 * other line of the file stays byte-identical. Pure.
 */

type Lines = {
  /** The lines of the file, each without its `\n`; a `\r` stays at its end. */
  lines: string[];
  /** The index of the opening and of the closing line `---`. */
  open: number;
  close: number;
};

/** The lines of a file and where its front matter stands, or null without a closed block. */
function frontMatterLines(raw: string): Lines | null {
  const lines = raw.split("\n");
  const bare = (i: number) => lines[i].replace(/\r$/, "").replace(/^\uFEFF/, "");
  if (lines.length === 0 || bare(0) !== "---") return null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].replace(/\r$/, "") === "---") return { lines, open: 0, close: i };
  }
  return null;
}

export type Segment = {
  /** The key, or null when the entry cannot be read alone. */
  key: string | null;
  /** The lines of the entry, as indexes of the file: from `start` to before `end`. */
  start: number;
  end: number;
  /** The text of the entry, without trailing blank and comment lines. */
  text: string;
};

/** Whether a line of the block starts a new top-level entry: not indented, no comment, no list item. */
function startsEntry(line: string): boolean {
  const l = line.replace(/\r$/, "");
  return l !== "" && !/^[\s#]/.test(l) && !/^-(\s|$)/.test(l);
}

/** Whether a line only carries nothing: empty, or a comment at the start of the line. */
const idle = (line: string) => /^(#.*)?\r?$/.test(line) || /^\s*\r?$/.test(line);

function segmentsOf(f: Lines): Segment[] {
  const out: Segment[] = [];
  for (let i = f.open + 1; i < f.close; i++) {
    if (!startsEntry(f.lines[i])) continue;
    let j = i + 1;
    while (j < f.close && !startsEntry(f.lines[j])) j++;
    // Trailing blank lines and comments at the start of a line stay outside.
    let end = j;
    while (end > i + 1 && idle(f.lines[end - 1])) end--;
    const text = f.lines
      .slice(i, end)
      .map((l) => l.replace(/\r$/, ""))
      .join("\n");
    let key: string | null = null;
    try {
      const value = yaml.load(text, { schema: yaml.CORE_SCHEMA });
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const keys = Object.keys(value);
        if (keys.length === 1) key = keys[0];
      }
    } catch {
      key = null;
    }
    out.push({ key, start: i, end, text });
    i = j - 1;
  }
  return out;
}

/**
 * The top-level entries of the front matter of a file with their text, in
 * order. Empty without a closed block.
 */
export function topLevelSegments(raw: string): Segment[] {
  const f = frontMatterLines(raw);
  return f ? segmentsOf(f) : [];
}

/** A verification event as the application writes it. */
export type AppendedEvent = { by: string; at: string };

/** A value written as YAML: quoted with JSON, which is valid YAML. */
const quoted = (v: unknown) => JSON.stringify(v);

/** One event as a flow mapping on one line. */
function flowOf(event: unknown): string {
  if (!event || typeof event !== "object" || Array.isArray(event)) return quoted(event);
  const parts = Object.entries(event as Record<string, unknown>).map(
    ([k, v]) => `${/^[A-Za-z_][\w-]*$/.test(k) ? k : quoted(k)}: ${quoted(v)}`,
  );
  return `{ ${parts.join(", ")} }`;
}

/** The events of `verified` as a list: a bare mapping is a list of one, absent none. */
export function verifiedList(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

/** Values compared by their content, keys in any order. */
export function sameValue(a: unknown, b: unknown): boolean {
  return stable(a) === stable(b);
}

function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v) ?? "undefined";
}

export class AppendFailed extends Error {}

/**
 * Appends an event to `verified` of a page and changes nothing else: an existing block list gets one more
 * item line in the same indentation; a flow list, a bare mapping or an empty
 * value is rewritten as a block list, the only key that may change its form;
 * without `verified` the key is added at the end of the front matter. The
 * values of the new event are quoted. The result is parsed again and must
 * hold every other key unchanged; otherwise `AppendFailed`.
 */
export function appendVerified(raw: string, event: AppendedEvent): string {
  const before = parseFrontMatter(raw);
  const f = frontMatterLines(raw);
  if (before.state !== "ok" || !f) {
    throw new AppendFailed("The page has no readable front matter.");
  }
  const eol = f.lines[f.open].endsWith("\r") ? "\r" : "";
  const item = flowOf({ by: event.by, at: event.at });
  const lines = [...f.lines];
  const segment = segmentsOf(f).find((s) => s.key === "verified");
  if (!segment) {
    lines.splice(f.close, 0, `verified:${eol}`, `  - ${item}${eol}`);
  } else {
    const first = lines[segment.start].replace(/\r$/, "");
    const rest = first
      .replace(/^verified\s*:/, "")
      .replace(/\s+#.*$/, "")
      .trim();
    const items = lines
      .slice(segment.start + 1, segment.end)
      .map((l) => /^(\s*)-(\s|$)/.exec(l.replace(/\r$/, "")))
      .find((m) => m !== null);
    if (rest === "" && items) {
      lines.splice(segment.end, 0, `${items[1]}- ${item}${eol}`);
    } else {
      const events = verifiedList(before.data.verified);
      const written = [
        `verified:${eol}`,
        ...events.map((e) => `  - ${flowOf(e)}${eol}`),
        `  - ${item}${eol}`,
      ];
      lines.splice(segment.start, segment.end - segment.start, ...written);
    }
  }
  const result = lines.join("\n");
  const after = parseFrontMatter(result);
  const expected = { ...before.data, verified: [...verifiedList(before.data.verified), event] };
  if (after.state !== "ok" || !sameValue(after.data, expected) || after.body !== before.body) {
    throw new AppendFailed("The verification could not be appended without other changes.");
  }
  return result;
}

/**
 * Sets or removes top-level keys of the front matter and changes nothing
 * else. A key with a string gets the line `key: "<value>"` in
 * its place, or at the end of the front matter when it is missing; a key
 * with a mapping of strings gets it in flow notation; a key with null is
 * removed with its lines. Every other line of the file stays
 * byte-identical. The result is parsed again and must hold every other key
 * unchanged; otherwise `AppendFailed`.
 */
export type KeyValue = string | null | Record<string, string>;

export function setKeys(raw: string, changes: Record<string, KeyValue>): string {
  const before = parseFrontMatter(raw);
  const f = frontMatterLines(raw);
  if (before.state !== "ok" || !f) {
    throw new AppendFailed("The page has no readable front matter.");
  }
  const eol = f.lines[f.open].endsWith("\r") ? "\r" : "";
  const segments = segmentsOf(f);
  // Replacements from the end, so that the indexes before stay valid.
  const edits: Array<{ start: number; end: number; lines: string[] }> = [];
  const added: string[] = [];
  for (const [key, value] of Object.entries(changes)) {
    const own = segments.filter((s) => s.key === key);
    if (own.length > 1) throw new AppendFailed(`The key ${key} stands more than once.`);
    const line =
      value === null
        ? []
        : typeof value === "string"
          ? [`${key}: ${quoted(value)}${eol}`]
          : [
              // A mapping of strings in flow notation, such as a release.
              `${key}: { ${Object.entries(value)
                .map(([k, v]) => `${k}: ${quoted(v)}`)
                .join(", ")} }${eol}`,
            ];
    if (own.length === 1) edits.push({ start: own[0].start, end: own[0].end, lines: line });
    else added.push(...line);
  }
  const lines = [...f.lines];
  if (added.length > 0) lines.splice(f.close, 0, ...added);
  for (const e of edits.sort((a, b) => b.start - a.start)) {
    lines.splice(e.start, e.end - e.start, ...e.lines);
  }
  const result = lines.join("\n");
  const after = parseFrontMatter(result);
  const expected: Record<string, unknown> = { ...before.data };
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) delete expected[key];
    else expected[key] = value;
  }
  if (after.state !== "ok" || !sameValue(after.data, expected) || after.body !== before.body) {
    throw new AppendFailed("The keys could not be set without other changes.");
  }
  return result;
}
