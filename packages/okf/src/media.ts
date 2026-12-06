/**
 * The file types the media route serves. What is not
 * listed here is an asset of the bundle too, listed in the index without a
 * type, but never served. Text is never served with an executable type.
 */

const TEXT = "text/plain; charset=utf-8";

/** By extension, lowercase, without the dot. */
export const MEDIA_TYPES: Readonly<Record<string, string>> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  txt: TEXT,
  csv: TEXT,
  json: TEXT,
  yaml: TEXT,
  yml: TEXT,
  py: TEXT,
  sql: TEXT,
  js: TEXT,
  ts: TEXT,
  sh: TEXT,
};

/** Files without an extension that are served as plain text, matched exactly. */
export const TEXT_NAMES: readonly string[] = ["LICENSE", "NOTICE", "COPYING"];

/** The extensions of images, which may be embedded in a page. */
export const IMAGE_EXTENSIONS: readonly string[] = ["png", "jpg", "jpeg", "gif", "webp", "svg"];

/** The extension of a path, lowercase, or the empty string. */
export function extension(file: string): string {
  const name = file.slice(file.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
}

/** The type under which the media route serves a file, or null if it does not serve it. */
export function mediaType(file: string): string | null {
  const name = file.slice(file.lastIndexOf("/") + 1);
  if (TEXT_NAMES.includes(name)) return TEXT;
  return MEDIA_TYPES[extension(file)] ?? null;
}

/** Whether a file is an image the renderer may embed. */
export function isImage(file: string): boolean {
  return IMAGE_EXTENSIONS.includes(extension(file));
}

/** Whether a served type is plain text. */
export function isText(type: string | null): boolean {
  return type === TEXT;
}
