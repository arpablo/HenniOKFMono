import { createHash } from "node:crypto";
import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import { isHiddenPath } from "@okfmono/okf/resolve";
import { SLUG } from "@okfmono/okf/slug";
import { SERVICE_LIST_LIMITS, filePathAllowed } from "@okfmono/okf-sources/service-list";
import {
  type Converter,
  type FileContent,
  type ProducedBundle,
  ProducerError,
  type SourceFiles,
} from "./converter.ts";

/**
 * From a source to bundles that can be delivered: it runs the converter,
 * checks what it gave back, and works out size, SHA-256 and version. The
 * version of a bundle is a hash of the converter, its version, and the
 * paths and contents of all files, so that it changes exactly when a reader
 * would get something else, also after a deletion.
 */

export type PreparedFile = { path: string; size: number; sha256: string; content: FileContent };

export type PreparedBundle = {
  id: string;
  version: string;
  changedAt: string | null;
  /** Sorted by path. */
  files: PreparedFile[];
};

export type Message = { text: string; file: string | null };

export type Production = { bundles: PreparedBundle[]; messages: Message[] };

/** Opens the content of a file as a stream, or gives it back when it is in memory. */
export function contentOf(content: FileContent): Buffer | fs.ReadStream {
  if (typeof content === "string") return Buffer.from(content, "utf8");
  return Buffer.isBuffer(content) ? content : fs.createReadStream(content.file);
}

async function measure(content: FileContent): Promise<{ size: number; sha256: string }> {
  const hash = createHash("sha256");
  const from = contentOf(content);
  if (Buffer.isBuffer(from)) {
    return { size: from.length, sha256: hash.update(from).digest("hex") };
  }
  let size = 0;
  from.on("data", (chunk) => (size += chunk.length));
  await pipeline(from, hash);
  return { size, sha256: hash.digest("hex") };
}

/** Checks a bundle of a converter and works out its version. */
export async function prepareBundle(
  converter: Pick<Converter, "name" | "version">,
  bundle: ProducedBundle,
): Promise<PreparedBundle> {
  const { id } = bundle;
  if (id.length > SERVICE_LIST_LIMITS.id || !SLUG.test(id)) {
    throw new ProducerError(
      `The bundle "${id}" needs an id of lowercase letters, digits and hyphens.`,
    );
  }
  const paths = Object.keys(bundle.files).sort((a, b) => (a < b ? -1 : 1));
  const seen = new Map<string, string>();
  for (const p of paths) {
    if (!filePathAllowed(p) || isHiddenPath(p)) {
      throw new ProducerError(`The bundle ${id} holds a file with the path "${p}".`);
    }
    // One of the two would be lost on macOS and Windows.
    const folded = p.normalize("NFC").toLowerCase();
    const other = seen.get(folded);
    if (other !== undefined) {
      throw new ProducerError(`The bundle ${id} holds ${other} and ${p}, the same name.`);
    }
    seen.set(folded, p);
  }
  if (!paths.some((p) => /\.md$/i.test(p))) {
    throw new ProducerError(`The bundle ${id} holds no Markdown file.`);
  }
  const files: PreparedFile[] = [];
  for (const p of paths) {
    const content = bundle.files[p];
    files.push({ path: p, content, ...(await measure(content)) });
  }
  const version = createHash("sha256")
    .update(
      JSON.stringify([converter.name, converter.version, files.map((f) => [f.path, f.sha256])]),
    )
    .digest("hex");
  return { id, version, changedAt: bundle.changedAt ?? null, files };
}

/** What a converter is told besides its source; see `ConverterOptions`. */
export type ProduceOptions = {
  author?: string | null;
  id?: string | null;
  title?: string | null;
};

/**
 * Runs a converter over a source. A result without a bundle is refused: a
 * folder that is not there at the moment must not empty the target.
 */
export async function produce(
  converter: Converter,
  source: SourceFiles,
  options: ProduceOptions = {},
): Promise<Production> {
  const messages: Message[] = [];
  const made = await converter.convert(source, {
    author: options.author ?? null,
    id: options.id ?? null,
    title: options.title ?? null,
    report: (text, file) => messages.push({ text, file: file ?? null }),
  });
  if (made.length === 0) throw new ProducerError("The source gives no bundle.");
  if (converter.layout === "bundle" && made.length !== 1) {
    throw new ProducerError(`The converter ${converter.name} makes one bundle, not several.`);
  }
  const bundles: PreparedBundle[] = [];
  for (const bundle of made) {
    if (bundles.some((b) => b.id === bundle.id)) {
      throw new ProducerError(`The converter gives the bundle ${bundle.id} twice.`);
    }
    bundles.push(await prepareBundle(converter, bundle));
  }
  return { bundles: bundles.sort((a, b) => (a.id < b.id ? -1 : 1)), messages };
}
