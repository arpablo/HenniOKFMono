import type { Nodes, Root } from "mdast";

/**
 * A warning (safety message) in a bundle: a
 * fenced code block with the info string `warning`. Above the first empty line
 * stand fields `name: value`, below it the message as plain text. The block is
 * an agreement of this application, not part of OKF; a faulty block stays a
 * code block and gives the finding `warning-block`.
 *
 * The English field names apply; the German names stay accepted as aliases. A block uses
 * one spelling per field; the same field in both spellings is faulty. Pure.
 */

/** The info string after the fence. */
export const WARNING_INFO = "warning";

export const WARNING_LEVELS = [
  "danger",
  "warning",
  "caution",
  "notice",
  "environment",
] as const;
export type WarningLevel = (typeof WARNING_LEVELS)[number];

export const WARNING_STANDARDS = ["iso_7010", "din_4844-2", "ansi_z535"] as const;
export type WarningStandard = (typeof WARNING_STANDARDS)[number];

export const WARNING_LIMITS = { block: 8000, signal: 40, title: 200 } as const;

/** The fields with their German aliases. `symbol` is the same in both. */
export const WARNING_FIELDS = {
  level: "stufe",
  signal: "signalwort",
  title: "titel",
  sign: "zeichen",
  symbol: "symbol",
  standard: "norm",
} as const;
type Field = keyof typeof WARNING_FIELDS;

export type WarningPart =
  { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

export type Warning = {
  level: WarningLevel;
  signal: string;
  title: string | null;
  /** Path of the safety alert symbol in the signal word panel, as it stands in the block. */
  sign: string | null;
  /** Paths of the signs for the kind of hazard. */
  symbols: string[];
  standard: WarningStandard | null;
  message: WarningPart[];
};

export type WarningResult = { ok: true; warning: Warning } | { ok: false; reason: string };

const LINE = /^([a-z]+):(.*)$/;

/** Field name by its English or German spelling. */
const BY_NAME = new Map<string, Field>(
  (Object.entries(WARNING_FIELDS) as Array<[Field, string]>).flatMap(([english, german]) => [
    [english, english],
    [german, english],
  ]),
);

function fault(reason: string): WarningResult {
  return { ok: false, reason };
}

/** The message: paragraphs, and lists of lines starting with `- `. */
function readMessage(lines: string[]): WarningPart[] {
  const parts: WarningPart[] = [];
  let open: WarningPart | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === "") {
      open = null;
      continue;
    }
    const item = /^-\s+(.*)$/.exec(line);
    if (item) {
      if (open?.kind !== "list") {
        open = { kind: "list", items: [] };
        parts.push(open);
      }
      open.items.push(item[1]);
    } else if (open?.kind === "list") {
      // A line without a dash continues the entry before it.
      const last = open.items.length - 1;
      open.items[last] = `${open.items[last]} ${line}`;
    } else if (open?.kind === "paragraph") {
      open.text = `${open.text} ${line}`;
    } else {
      open = { kind: "paragraph", text: line };
      parts.push(open);
    }
  }
  return parts.filter((p) => (p.kind === "paragraph" ? p.text !== "" : p.items.length > 0));
}

/** Reads the content of a block; `reason` says in English why it is no warning. */
export function parseWarning(content: string): WarningResult {
  if (content.length > WARNING_LIMITS.block) {
    return fault(`The block is longer than ${WARNING_LIMITS.block} characters.`);
  }
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  while (lines.length > 0 && lines[0].trim() === "") lines.shift();
  const end = lines.findIndex((l) => l.trim() === "");
  const head = end < 0 ? lines : lines.slice(0, end);
  const rest = end < 0 ? [] : lines.slice(end + 1);

  const values = new Map<Field, string>();
  /** Which spelling a field used first. */
  const spelling = new Map<Field, string>();
  const symbols: string[] = [];
  for (const line of head) {
    const m = LINE.exec(line.trim());
    if (!m) return fault(`The line "${line.trim().slice(0, 60)}" is not a field.`);
    const [, name, raw] = m;
    const field = BY_NAME.get(name);
    if (!field) return fault(`There is no field ${name}.`);
    const value = raw.trim();
    if (value === "") return fault(`The field ${name} is empty.`);
    const seen = spelling.get(field);
    if (seen !== undefined && seen !== name) {
      return fault(`The field ${field} stands in both spellings, ${seen} and ${name}.`);
    }
    spelling.set(field, name);
    if (field === "symbol") {
      symbols.push(value);
      continue;
    }
    if (values.has(field)) return fault(`The field ${name} stands more than once.`);
    values.set(field, value);
  }

  const level = values.get("level");
  if (!level) return fault("The field level is missing.");
  if (!(WARNING_LEVELS as readonly string[]).includes(level)) {
    return fault(`There is no level ${level}.`);
  }
  const signal = values.get("signal");
  if (!signal) return fault("The field signal is missing.");
  if (signal.length > WARNING_LIMITS.signal) {
    return fault(`The signal word is longer than ${WARNING_LIMITS.signal} characters.`);
  }
  const title = values.get("title") ?? null;
  if (title && title.length > WARNING_LIMITS.title) {
    return fault(`The title is longer than ${WARNING_LIMITS.title} characters.`);
  }
  const standard = values.get("standard") ?? null;
  if (standard && !(WARNING_STANDARDS as readonly string[]).includes(standard)) {
    return fault(`There is no standard ${standard}.`);
  }
  const message = readMessage(rest);
  if (!title && message.length === 0) return fault("Title and message are both missing.");

  return {
    ok: true,
    warning: {
      level: level as WarningLevel,
      signal,
      title,
      sign: values.get("sign") ?? null,
      symbols,
      standard: standard as WarningStandard | null,
      message,
    },
  };
}

/** Signal word, title and message as text, without the names of the fields and without paths. */
export function warningText(w: Warning): string {
  const parts = [w.signal];
  if (w.title) parts.push(w.title);
  for (const p of w.message) {
    if (p.kind === "paragraph") parts.push(p.text);
    else parts.push(...p.items);
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

/** The image paths of a warning: the sign first, then the symbols. */
export function warningImages(w: Warning): string[] {
  return w.sign ? [w.sign, ...w.symbols] : [...w.symbols];
}

/**
 * A remark plugin: marks every `warning` block inside a numbered list as
 * embedded. The renderer reads it as `data-embedded` on the `code` element;
 * from the HTML tree alone a component does not see its ancestors.
 */
export function markEmbeddedWarnings() {
  return (tree: Root) => {
    const walk = (node: Nodes, inSteps: boolean) => {
      if (node.type === "code" && node.lang === WARNING_INFO && inSteps) {
        node.data = {
          ...node.data,
          hProperties: { ...node.data?.hProperties, dataEmbedded: "yes" },
        };
      }
      const inside = inSteps || (node.type === "list" && node.ordered === true);
      if ("children" in node) for (const child of node.children) walk(child, inside);
    };
    walk(tree, false);
  };
}
