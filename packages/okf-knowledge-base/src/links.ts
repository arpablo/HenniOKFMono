import type { Nodes } from "mdast";
import { parseBody } from "@okfmono/okf/markdown";

/**
 * The link targets of a Markdown body, changed in place. Only the destination of a link, an image or a reference
 * definition changes; every other character of the body stays as written.
 * Pure.
 */

/** A destination as it stands in the text, with its place in the body. */
type Place = { start: number; end: number; value: string };

/** The destination after `](`, from `from` on: `<...>` or up to the matching bracket. */
function inlineDestination(body: string, from: number, limit: number): Place | null {
  let i = from;
  while (i < limit && /[ \t\n]/.test(body[i])) i++;
  if (i >= limit) return null;
  if (body[i] === "<") {
    const close = body.indexOf(">", i + 1);
    if (close === -1 || close >= limit) return null;
    return { start: i, end: close + 1, value: body.slice(i + 1, close) };
  }
  let depth = 0;
  let j = i;
  for (; j < limit; j++) {
    const c = body[j];
    if (c === "\\") {
      j++;
      continue;
    }
    if (/[ \t\n]/.test(c)) break;
    if (c === "(") depth++;
    if (c === ")") {
      if (depth === 0) break;
      depth--;
    }
  }
  return j > i ? { start: i, end: j, value: body.slice(i, j) } : null;
}

/** The place of the destination of an inline link or image, or null for a reference. */
function placeOfInline(body: string, node: Nodes): Place | null {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  if (start === undefined || end === undefined) return null;
  // The label ends where the last child ends; an image has none, so its
  // label is walked: the first `]` at depth 0.
  let labelEnd: number;
  if ("children" in node && node.children.length > 0) {
    const last = node.children[node.children.length - 1].position?.end.offset;
    if (last === undefined) return null;
    labelEnd = last;
  } else {
    labelEnd = start + (node.type === "image" ? 2 : 1);
  }
  let depth = 0;
  let i = labelEnd;
  for (; i < end; i++) {
    const c = body[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (c === "[") depth++;
    if (c === "]") {
      if (depth === 0) break;
      depth--;
    }
  }
  if (body[i] !== "]" || body[i + 1] !== "(") return null;
  return inlineDestination(body, i + 2, end);
}

/** The place of the destination of a reference definition `[label]: destination`. */
function placeOfDefinition(body: string, node: Nodes): Place | null {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  if (start === undefined || end === undefined) return null;
  const text = body.slice(start, end);
  const m = /^\[(?:\\.|[^\]\\])*\]:[ \t\n]*/.exec(text);
  if (!m) return null;
  return inlineDestination(body, start + m[0].length, end);
}

/** A destination as it is written: in angle brackets when it holds a space or a bracket. */
function written(value: string): string {
  return /[\s()<>]/.test(value) ? `<${value.replace(/[<>]/g, "")}>` : value;
}

/**
 * The body with every link target replaced by what `change` returns for
 * it; `null` leaves the target as written. `change` gets the destination
 * as it stands in the text and whether it belongs to an image.
 */
export function rewriteLinks(
  body: string,
  change: (value: string, image: boolean) => string | null,
): string {
  const places: Array<Place & { image: boolean }> = [];
  const walk = (node: Nodes) => {
    if (node.type === "link" || node.type === "image") {
      const p = placeOfInline(body, node);
      if (p) places.push({ ...p, image: node.type === "image" });
    } else if (node.type === "definition") {
      const p = placeOfDefinition(body, node);
      // Whether a definition serves an image is not known here; a path is a path.
      if (p) places.push({ ...p, image: false });
    }
    if ("children" in node) for (const c of node.children) walk(c);
  };
  walk(parseBody(body));
  let out = body;
  for (const p of places.sort((a, b) => b.start - a.start)) {
    const next = change(p.value, p.image);
    if (next === null || next === p.value) continue;
    out = out.slice(0, p.start) + written(next) + out.slice(p.end);
  }
  return out;
}

/** The fields of a warning block that name an image, in both spellings. */
const IMAGE_FIELD = /^([ \t]*(?:sign|zeichen|symbol)[ \t]*:[ \t]*)(.*?)([ \t]*)$/;

/**
 * The body with the image paths of its warning blocks replaced: the fields
 * `sign` and `symbol` in the head of a fenced block `warning`. Nothing else
 * of a warning changes, never its wording.
 */
export function rewriteWarningImages(
  body: string,
  change: (value: string) => string | null,
): string {
  const blocks: Array<{ start: number; end: number }> = [];
  const walk = (node: Nodes) => {
    if (node.type === "code" && node.lang === "warning") {
      const start = node.position?.start.offset;
      const end = node.position?.end.offset;
      if (start !== undefined && end !== undefined) blocks.push({ start, end });
    }
    if ("children" in node) for (const c of node.children) walk(c);
  };
  walk(parseBody(body));
  let out = body;
  for (const b of blocks.sort((x, y) => y.start - x.start)) {
    const lines = out.slice(b.start, b.end).split("\n");
    // The head ends at the first empty line after the opening fence.
    for (let i = 1; i < lines.length - 1; i++) {
      const bare = lines[i].replace(/\r$/, "");
      if (bare.trim() === "" && i > 1) break;
      const m = IMAGE_FIELD.exec(bare);
      if (!m || m[2] === "") continue;
      const next = change(m[2]);
      if (next === null || next === m[2]) continue;
      lines[i] = `${m[1]}${next}${m[3]}${lines[i].endsWith("\r") ? "\r" : ""}`;
    }
    out = out.slice(0, b.start) + lines.join("\n") + out.slice(b.end);
  }
  return out;
}

/** The keys of the front matter whose value is a path (OKF 0.3, §5, §10). */
const PATH_FIELD =
  /(\b(?:resource|superseded_by|computation)[ \t]*:[ \t]*)(?:"([^"\n]*)"|'([^'\n]*)'|([^\s#,}\]"'|>][^\n#,}\]]*?))(?=[ \t]*(?:[,}\]]|#|\r?$))/gm;

/**
 * A file with the path fields of its front matter replaced: `resource`
 * (also of a source, an executor and an attester), `superseded_by` and
 * `computation`. A changed value is written quoted. The body stays.
 */
export function rewritePathFields(
  raw: string,
  change: (value: string) => string | null,
): string {
  const lines = raw.split("\n");
  if (lines[0].replace(/\r$/, "").replace(/^\uFEFF/, "") !== "---") return raw;
  let close = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].replace(/\r$/, "") === "---") {
      close = i;
      break;
    }
  }
  if (close === -1) return raw;
  const head = lines.slice(1, close).join("\n");
  const next = head.replace(PATH_FIELD, (all, key: string, double, single, plain) => {
    const value = (double ?? single ?? plain) as string;
    const to = change(value.trim());
    return to === null || to === value.trim() ? all : `${key}${JSON.stringify(to)}`;
  });
  if (next === head) return raw;
  return [lines[0], ...next.split("\n"), ...lines.slice(close)].join("\n");
}

/** The values of the path fields of a file, in order. */
export function pathFields(raw: string): string[] {
  const out: string[] = [];
  rewritePathFields(raw, (value) => {
    out.push(value);
    return null;
  });
  return out;
}
