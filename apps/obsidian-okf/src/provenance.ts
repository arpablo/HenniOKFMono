import path from "node:path";
import { parseActor } from "@okfmono/okf/actor";
import { parseBody } from "@okfmono/okf/markdown";
import { STATUS_VALUES } from "@okfmono/okf/metadata";
import type { SourceFile } from "@okfmono/okf-producer/converter";
import { hrefTo } from "./body.ts";
import {
  type Config,
  dateIn,
  firstOf,
  keyOf,
  modifiedAt,
  property,
  withoutFraction,
} from "./config.ts";
import type { Note, Vault } from "./vault.ts";

/**
 * What a page says about where its content comes from, out of the properties
 * the configuration of the vault names. Nothing is guessed: a person without
 * an actor and a review without a date are reported and left out.
 */

type Event = { by: string; at: string };

export type Provenance = {
  generated: Event;
  verified?: Event[];
  sources?: { resource: string; title?: string }[];
  status?: string;
  stale_after?: string;
  superseded_by?: string;
};

export type ProvenanceContext = {
  config: Config;
  note: Note;
  data: Record<string, unknown>;
  vault: Vault;
  /** Who made a page whose note names nobody. */
  author: string;
  titleOf: (note: Note) => string;
  report: (text: string) => void;
};

const textsIn = (value: unknown): string[] =>
  (Array.isArray(value) ? value : [value])
    .filter((v) => typeof v === "string" || typeof v === "number")
    .map((v) => String(v).trim())
    .filter(Boolean);

/** A link in a property, of Obsidian or of Markdown; null for any other text. */
function linkIn(text: string): { target: string; shown: string | null } | null {
  const wiki = /^!?\[\[([^[\]|]+)(?:\|([^\]]*))?\]\]$/.exec(text);
  if (wiki) return { target: wiki[1].trim(), shown: wiki[2]?.trim() || null };
  const markdown = /^\[([^\]]*)\]\(<?([^<>]+?)>?\)$/.exec(text);
  if (markdown) return { target: markdown[2].trim(), shown: markdown[1].trim() || null };
  return null;
}

const isAddress = (text: string) => /^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(text);

function decoded(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** The provenance of a page, and the files of the vault it names. */
export function provenanceOf(context: ProvenanceContext): {
  provenance: Provenance;
  files: string[];
} {
  const { config, note, data, vault, titleOf, report } = context;
  const rules = config.provenance;
  const files: string[] = [];

  /** The actors of a list of properties; a name without one is reported. */
  const actorsOf = (names: readonly string[]): string[] => {
    const found = firstOf(data, names);
    if (!found) return [];
    return textsIn(found.value).flatMap((text) => {
      const link = linkIn(text);
      const spellings = [text, link?.shown, link?.target].filter((s) => s != null).map(keyOf);
      const known = Object.keys(rules.actors).find((n) => spellings.includes(keyOf(n.trim())));
      if (known !== undefined) return [rules.actors[known].trim()];
      if (parseActor(text).form !== "malformed") return [text];
      report(`"${text}" in "${found.name}" is no actor; name one under provenance.actors`);
      return [];
    });
  };
  const dateOf = (names: readonly string[]): string | undefined => {
    const found = firstOf(data, names);
    if (!found) return undefined;
    const date = dateIn(found.value);
    if (date.state === "instant") return withoutFraction(date.iso);
    report(`its property "${found.name}" holds no date such as 2026-01-31`);
    return undefined;
  };
  /** Where a text of a property leads: an address, or a file of the bundle. */
  const placeOf = (text: string): { href: string; title: string | null } | null => {
    const link = linkIn(text);
    const target = link?.target ?? text;
    if (isAddress(target)) return { href: target, title: link?.shown ?? null };
    if (!link) return null;
    const found: Note | SourceFile | null = vault.find(
      decoded(target.replace(/#.*/, "")),
      note.path,
    );
    if (!found) return null;
    if ("file" in found) {
      return { href: hrefTo(note.file, found.file), title: link.shown ?? titleOf(found) };
    }
    files.push(found.path);
    const title = link.shown ?? path.posix.basename(found.path);
    return { href: hrefTo(note.file, found.path), title };
  };

  const provenance: Provenance = {
    generated: {
      by: actorsOf(rules.generatedBy)[0] ?? context.author,
      at: modifiedAt(config, { data, changedAt: note.changedAt }, report),
    },
  };

  const reviewers = actorsOf(rules.verifiedBy);
  if (reviewers.length > 0) {
    const at = dateOf(rules.verifiedAt);
    if (at) provenance.verified = reviewers.map((by) => ({ by, at }));
    else report("names who verified it without a date, so it does not count as verified");
  }

  const sources = rules.sources
    .flatMap((name) => textsIn(property(data, name)))
    .map((text) => {
      const place = placeOf(text);
      if (place) {
        return { resource: place.href, ...(place.title ? { title: place.title } : {}) };
      }
      // OKF takes a description where there is no address, such as a book.
      const link = linkIn(text);
      return { resource: link ? (link.shown ?? link.target) : text };
    });
  if (sources.length > 0) provenance.sources = sources;

  const status = firstOf(data, rules.status);
  if (status) {
    const text = textsIn(status.value)[0] ?? "";
    const known = Object.keys(rules.statusMap).find((s) => keyOf(s.trim()) === keyOf(text));
    const value = known === undefined ? text.toLowerCase() : rules.statusMap[known];
    if ((STATUS_VALUES as readonly string[]).includes(value)) provenance.status = value;
    else report(`the status "${text}" has no place in provenance.statusMap and was left out`);
  }

  const stale = dateOf(rules.staleAfter);
  if (stale) provenance.stale_after = stale;

  const successor = firstOf(data, rules.supersededBy);
  if (successor) {
    const place = placeOf(textsIn(successor.value)[0] ?? "");
    if (place) provenance.superseded_by = place.href;
    else report(`its property "${successor.name}" leads to no page and to no address`);
  }
  return { provenance, files };
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Whether a review counts by the dates of the properties although the file of
 * the note changed on a later day. The day of the review itself is left out,
 * since writing the review into the note changes the file too.
 */
export function changedAfterReview(
  { generated, verified = [] }: Provenance,
  changedAt: string,
): boolean {
  const latest = Math.max(...verified.map((v) => Date.parse(v.at)));
  if (verified.length === 0 || latest < Date.parse(generated.at)) return false;
  return Date.parse(changedAt) >= (Math.floor(latest / DAY) + 1) * DAY;
}

type Node = { type: string; value?: string; alt?: string | null; children?: Node[] };

const textOf = (n: Node): string =>
  n.type === "image" || n.type === "html"
    ? ""
    : n.type === "break"
      ? " "
      : (n.value ?? (n.children ?? []).map(textOf).join(""));

/** How long a description from the text may get. */
const DESCRIPTION_LENGTH = 200;

/** The description of a note by the configuration; null leaves what the note says itself. */
export function descriptionOf(
  config: Config,
  data: Record<string, unknown>,
  body: string,
): string | null {
  const { properties, fromText } = config.description;
  for (const name of [...properties, "description"]) {
    const text = textsIn(property(data, name))
      .map((t) => linkIn(t)?.shown ?? linkIn(t)?.target ?? t)
      .join(", ")
      .replace(/\s+/g, " ");
    if (text) return text;
  }
  if (!fromText) return null;
  for (const node of (parseBody(body) as Node).children ?? []) {
    if (node.type !== "paragraph") continue;
    // A paragraph of an embed or of tags alone says nothing.
    const [only, ...others] = node.children ?? [];
    if (others.length === 0 && (only as { title?: string })?.title === "embed") continue;
    const text = textOf(node).replace(/\s+/g, " ").trim();
    if (text.replace(/#[^\s#]+/g, "").trim() === "") continue;
    if (text.length <= DESCRIPTION_LENGTH) return text;
    const cut = text.slice(0, DESCRIPTION_LENGTH);
    return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : undefined)}…`;
  }
  return null;
}
