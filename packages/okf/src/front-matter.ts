import yaml from "js-yaml";

/**
 * The front matter of a Markdown file (OKF §4): the strict split and the parse with YAML 1.2 and the core schema.
 *
 * The front matter exists only if the first line is exactly `---`; it ends at
 * the next line that is exactly `---`. A line is compared without its line
 * break; a byte order mark at the start is dropped first. A `---` at the end of a longer line
 * never ends the block. The module is pure and never throws.
 */

export const FRONT_MATTER_LIMITS = {
  /** The block at most 64 KB. */
  bytes: 64 * 1024,
  /** At most 20 levels of nesting. */
  depth: 20,
  /** At most this many values after expanding aliases, against alias bombs. */
  nodes: 100_000,
} as const;

export type Split = {
  /** Whether the file starts with a line that is exactly `---`. */
  opened: boolean;
  /** The text between the delimiters, or null without a closing line or without front matter. */
  block: string | null;
  /** The body: after the closing line, or the whole file (without a BOM). */
  body: string;
  /** The line of the file on which the body starts, 1-based. */
  bodyLine: number;
};

/** Splits a file into front matter and body, strictly by the rules of §4. */
export function splitFrontMatter(raw: string): Split {
  const text = raw.startsWith("﻿") ? raw.slice(1) : raw;
  const lineAt = (start: number): { line: string; next: number } => {
    const end = text.indexOf("\n", start);
    const stop = end === -1 ? text.length : end;
    const line = text.slice(start, stop).replace(/\r$/, "");
    return { line, next: end === -1 ? text.length : end + 1 };
  };
  const first = lineAt(0);
  if (first.line !== "---") return { opened: false, block: null, body: text, bodyLine: 1 };
  let position = first.next;
  let lineNumber = 2;
  while (position < text.length) {
    const { line, next } = lineAt(position);
    if (line === "---") {
      const block = text.slice(first.next, position).replace(/\r?\n$/, "");
      return { opened: true, block, body: text.slice(next), bodyLine: lineNumber + 1 };
    }
    position = next;
    lineNumber += 1;
  }
  return { opened: true, block: null, body: text, bodyLine: 1 };
}

export type FrontMatter =
  /** No front matter: the first line is not `---`. */
  | { state: "none"; body: string; bodyLine: number }
  | {
      state: "ok";
      data: Record<string, unknown>;
      /** The raw block as it stands in the file, for "All front matter". */
      block: string;
      body: string;
      bodyLine: number;
    }
  | {
      state: "unreadable";
      /** Why, in English. */
      reason: string;
      block: string | null;
      body: string;
      bodyLine: number;
    };

/** How deep a value nests and how many values it has, aliases expanded. */
function measure(value: unknown): { depth: number; nodes: number } {
  const memo = new Map<object, { depth: number; nodes: number }>();
  const visiting = new Set<object>();
  const walk = (v: unknown): { depth: number; nodes: number } => {
    if (v === null || typeof v !== "object") return { depth: 0, nodes: 1 };
    const known = memo.get(v);
    if (known) return known;
    // A cycle would expand without end.
    if (visiting.has(v)) return { depth: Infinity, nodes: Infinity };
    visiting.add(v);
    let depth = 0;
    let nodes = 1;
    for (const child of Array.isArray(v) ? v : Object.values(v)) {
      const m = walk(child);
      depth = Math.max(depth, m.depth);
      nodes += m.nodes;
      if (nodes > FRONT_MATTER_LIMITS.nodes) break;
    }
    visiting.delete(v);
    const result = { depth: depth + 1, nodes };
    memo.set(v, result);
    return result;
  };
  return walk(value);
}

/**
 * Splits and parses. YAML 1.2 with the core schema: strings, numbers,
 * booleans, null, lists and mappings. `yes` stays a string and a date stays
 * its text, so a YAML-native date and a quoted one arrive alike. A
 * duplicate key, an unknown tag, a value other than a mapping, a missing
 * closing line or an exceeded limit make the block unreadable.
 */
export function parseFrontMatter(raw: string): FrontMatter {
  const split = splitFrontMatter(raw);
  if (!split.opened) return { state: "none", body: split.body, bodyLine: split.bodyLine };
  const { block, body, bodyLine } = split;
  if (block === null) {
    return {
      state: "unreadable",
      reason: "The front matter has no closing line that is exactly ---.",
      block: null,
      body,
      bodyLine,
    };
  }
  const unreadable = (reason: string): FrontMatter => ({
    state: "unreadable",
    reason,
    block,
    body,
    bodyLine,
  });
  if (Buffer.byteLength(block, "utf8") > FRONT_MATTER_LIMITS.bytes) {
    return unreadable(
      `The front matter is larger than ${FRONT_MATTER_LIMITS.bytes / 1024} KB.`,
    );
  }
  let value: unknown;
  try {
    // json: false (the default) rejects duplicate keys.
    value = yaml.load(block, { schema: yaml.CORE_SCHEMA });
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    return unreadable(`The front matter is not readable YAML: ${reason}`);
  }
  // An empty block, or one of comments only, is an empty mapping.
  if (value === undefined || value === null) value = {};
  if (typeof value !== "object" || Array.isArray(value)) {
    return unreadable("The front matter is not a mapping of keys.");
  }
  const m = measure(value);
  if (m.nodes > FRONT_MATTER_LIMITS.nodes) {
    return unreadable("The front matter expands to too many values.");
  }
  if (m.depth > FRONT_MATTER_LIMITS.depth) {
    return unreadable(
      `The front matter nests deeper than ${FRONT_MATTER_LIMITS.depth} levels.`,
    );
  }
  return { state: "ok", data: value as Record<string, unknown>, block, body, bodyLine };
}
