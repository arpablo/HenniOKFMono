import { STANDARD_KEYS, STATUS_VALUES } from "@okfmono/okf/metadata";
import { SCP_KEY, isUrn } from "@okfmono/okf-scp/scp";
import type { Report } from "./vault.ts";

/**
 * The properties of a note as the front matter of a page. A key of OKF
 * stays when its value has the shape OKF asks for. Every other property is
 * kept as `x-obsidian-...`, because OKF leaves the keys with `x-` to
 * whoever writes them.
 */

/** The property that holds the concept id of a note, a URN. */
export const ID_PROPERTY = "okf-id";

const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const isMapping = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isMappings = (v: unknown) => (Array.isArray(v) ? v : [v]).every(isMapping);

/** The shapes of the keys of OKF whose names a note may use for something else. */
const SHAPES: Record<string, (value: unknown) => boolean> = {
  type: isText,
  description: isText,
  resource: isText,
  sources: isMappings,
  usage_window: isMapping,
  generated: isMapping,
  verified: isMappings,
  status: (v) => (STATUS_VALUES as readonly unknown[]).includes(v),
  superseded_by: isText,
  stale_after: (v) => isText(v) && !Number.isNaN(Date.parse(v)),
  runtime: isText,
  parameters: isMappings,
  computation: isText,
  executor: isMapping,
  attester: isMapping,
};

/** The tags of a property: a list, or one text with commas or spaces between them. */
function tagsIn(value: unknown): string[] {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,\s]+/)
      : [value];
  return list
    .filter((t) => typeof t === "string" || typeof t === "number")
    .map((t) => String(t).trim().replace(/^#/, ""))
    .filter(Boolean);
}

const isEmpty = (v: unknown) =>
  v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

/** The title of a note: its property, else its name, as Obsidian shows it. */
export function titleIn(data: Record<string, unknown>, name: string): string {
  return isText(data.title) || typeof data.title === "number"
    ? String(data.title).trim()
    : name;
}

export function convertProperties(
  data: Record<string, unknown>,
  page: {
    name: string;
    /** The tags in the text. */
    tags: readonly string[];
    changedAt: string;
    author: string | null;
    report: Report;
  },
): Record<string, unknown> {
  const out: Record<string, unknown> = {
    type: isText(data.type) ? data.type : "Note",
    title: titleIn(data, page.name),
  };
  const tags = new Map<string, string>();
  for (const tag of [...tagsIn(data.tags), ...tagsIn(data.tag), ...page.tags]) {
    // Obsidian knows a tag without regard to case; its first spelling counts.
    if (!tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
  }
  let scp = isMapping(data[SCP_KEY]) ? data[SCP_KEY] : null;
  for (const [key, value] of Object.entries(data)) {
    if (["type", "title", "tags", "tag", "publish", SCP_KEY].includes(key) || isEmpty(value)) {
      if (key === "type" && !isEmpty(value) && !isText(value)) out["x-obsidian-type"] = value;
      continue;
    }
    if (key === ID_PROPERTY) {
      if (isUrn(value)) scp = { ...scp, id: value };
      else page.report(`${ID_PROPERTY} is no URN such as urn:uuid:... and was left out`);
      continue;
    }
    if (key.startsWith("x-") || (STANDARD_KEYS.includes(key) && SHAPES[key]?.(value))) {
      out[key] = value;
      continue;
    }
    const own = `x-obsidian-${key.trim().replace(/\s+/g, "-")}`;
    if (own in out) page.report(`two properties would become ${own}; the first counts`);
    else out[own] = value;
  }
  if (tags.size > 0) out.tags = [...tags.values()];
  // Who wrote a note is only said when its owner says it.
  if (page.author && !out.generated) {
    out.generated = { by: page.author, at: page.changedAt.replace(/\.\d+Z$/, "Z") };
  }
  if (scp && Object.keys(scp).length > 0) out[SCP_KEY] = scp;
  return out;
}
