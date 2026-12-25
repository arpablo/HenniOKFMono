import type { SourceLayout } from "@okfmono/okf-sources/source";

/**
 * What a converter is. It reads the files of a source in its own format and
 * gives back the files of OKF bundles. It does not know whether it runs as
 * a web service or writes into a repository: the rest of this package does
 * that, the same way for every converter.
 */

/** A file of the source. */
export type SourceFile = {
  /** Its path in the source, with `/`. */
  path: string;
  size: number;
  /** When it last changed, ISO: the time of the file, or of its last commit. */
  changedAt: string;
};

/** The source as a converter reads it; hidden and excluded files and links are not in it. */
export type SourceFiles = {
  /** What the source is called: the name of its folder or of its repository. */
  name: string;
  files: readonly SourceFile[];
  /** Whether it holds a file of this path. */
  has: (path: string) => boolean;
  /** The text of a file. */
  text: (path: string) => string;
  /** The content of a file for a bundle, without reading it. */
  copy: (path: string) => FileContent;
};

/** The content of a file of a bundle: a text, bytes, or a file to copy. */
export type FileContent = string | Buffer | { file: string };

export type ProducedBundle = {
  /** The lasting name of the bundle: lowercase letters, digits and hyphens. */
  id: string;
  /** Its files by path, with `/`. A hidden file is refused, since no reader would see it. */
  files: Record<string, FileContent>;
  /** When its content last changed, ISO, only to show. */
  changedAt?: string;
};

export type ConverterOptions = {
  /** Who wrote the source, for `generated.by` as OKF names an actor; null when not given. */
  author: string | null;
  /** The id and the title of the bundle, for a converter that makes one; null when not given. */
  id: string | null;
  title: string | null;
  /** Names what could not be converted; `file` is a path of the source. */
  report: (text: string, file?: string) => void;
};

export type Converter = {
  /** Lowercase letters, digits and hyphens. */
  name: string;
  /** Part of the version of every bundle, so that a better converter reaches the readers. */
  version: string;
  /** Whether it always makes exactly one bundle, or one per folder of the target. */
  layout: SourceLayout;
  /**
   * The same source gives the same files: no time of the conversion, no
   * random value. Otherwise every run would be a change.
   */
  convert: (source: SourceFiles, options: ConverterOptions) => Promise<ProducedBundle[]>;
};

/** Producing failed for a reason fit for the user. */
export class ProducerError extends Error {}
