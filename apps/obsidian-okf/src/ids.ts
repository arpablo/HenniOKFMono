import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { setKeys } from "@okfmono/okf/yaml-text";
import type { Output } from "@okfmono/okf-producer/check-source";
import { ProducerError } from "@okfmono/okf-producer/converter";
import { isAddress, openSource } from "@okfmono/okf-producer/source";
import { SCP_KEY, isUrn, urnKey } from "@okfmono/okf-scp/scp";
import { configOf } from "./config.ts";
import { ID_PROPERTY } from "./properties.ts";
import { readVault } from "./vault.ts";

/**
 * Gives the notes of a vault a concept id, so that comments and lasting
 * links stay with a note that is renamed or moved. It is the only part of
 * the converter that writes into a vault: it needs the option `--write`,
 * and without it only says what it would do. A copy of a note brings the id
 * of its original along and gets a new one.
 */

export const IDS_USAGE = `npm run obsidian -- ids --source <folder> [--exclude <folder>] [--write]
    gives every note a lasting id in its property ${ID_PROPERTY}; without --write it only lists them`;

/** The text of a note with its id; everything else stays byte for byte. */
export function withId(raw: string, id: string): string {
  const fm = parseFrontMatter(raw);
  if (fm.state === "ok") return setKeys(raw, { [ID_PROPERTY]: id });
  const mark = raw.startsWith("\uFEFF") ? "\uFEFF" : "";
  const eol = /\r\n/.test(raw) ? "\r\n" : "\n";
  return `${mark}---${eol}${ID_PROPERTY}: "${id}"${eol}---${eol}${raw.slice(mark.length)}`;
}

export async function idsCommand(
  argv: string[],
  options: { cwd: string; out?: Output },
): Promise<number> {
  const { out = console } = options;
  let values: { source?: string; exclude?: string[]; write?: boolean };
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        source: { type: "string" },
        exclude: { type: "string", multiple: true },
        write: { type: "boolean" },
      },
    }));
  } catch (error) {
    out.error(`${(error as Error).message}\n\n${IDS_USAGE}`);
    return 2;
  }
  if (!values.source || isAddress(values.source)) {
    out.error(`--source is a folder on this computer.\n\n${IDS_USAGE}`);
    return 2;
  }
  const root = path.resolve(options.cwd, values.source);
  try {
    const source = await openSource({ source: root, exclude: values.exclude, cache: root });
    const { notes } = readVault(source, configOf(source), () => {});
    const born = (p: string) => fs.statSync(path.join(root, p)).birthtimeMs;
    // The oldest file of several with one id is the original.
    const byAge = notes
      .map((note) => ({ note, at: born(note.path) }))
      .sort((a, b) => a.at - b.at || (a.note.path < b.note.path ? -1 : 1));
    const known = new Set<string>();
    let changed = 0;
    for (const { note } of byAge) {
      // An index is no concept, so nothing in OKF holds an id for it.
      if (note.isIndex) continue;
      const fm = note.frontMatter;
      if (fm.state === "unreadable") {
        out.log(`  ${note.path}: left as it is, its properties are not readable`);
        continue;
      }
      const data = fm.state === "ok" ? fm.data : {};
      const nested = data[SCP_KEY] as { id?: unknown } | null | undefined;
      const id = data[ID_PROPERTY] ?? nested?.id;
      if (isUrn(id) && !known.has(urnKey(id))) {
        known.add(urnKey(id));
        continue;
      }
      const why = isUrn(id) ? "a copy, gets an id of its own" : "gets an id";
      out.log(`  ${note.path}: ${why}`);
      changed += 1;
      if (!values.write) continue;
      const file = path.join(root, note.path);
      const { atime, mtime } = fs.statSync(file);
      const fresh = `urn:uuid:${randomUUID()}`;
      known.add(fresh);
      fs.writeFileSync(file, withId(fs.readFileSync(file, "utf8"), fresh));
      // An id is no change of the note, whose time the bundle shows.
      fs.utimesSync(file, atime, mtime);
    }
    if (changed === 0) out.log("Every note has its id.");
    else if (values.write) out.log(`${changed} notes were changed.`);
    else out.log(`${changed} notes would be changed. Add --write to do it.`);
    return 0;
  } catch (error) {
    if (!(error instanceof ProducerError)) throw error;
    out.error(error.message);
    return 1;
  }
}
