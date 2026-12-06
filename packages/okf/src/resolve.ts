import path from "node:path";
import { mediaType } from "./media";

/**
 * The one resolver for links, images, warning-block signs and path fields
 * (OKF §6, §6.2, §11.2):
 *
 * 1. A value with a URI scheme is an absolute URL; a value starting with `//`
 *    counts as external too.
 * 2. A value starting with `/` resolves from the bundle root.
 * 3. Any other value resolves from the directory of the file that contains it.
 *
 * The value is a URI reference: the fragment is kept and dropped for the
 * lookup, a query is dropped, percent-encoding is decoded once. A result
 * outside the bundle root is external and is never read from the file system;
 * a path into a segment starting with a dot is not part of the bundle. Paths
 * are case-sensitive. The module is pure: it looks only into the lists of
 * files it is given.
 */

/** What the resolver knows of a bundle. All paths relative to the root, with `/`. */
export type BundleFiles = {
  /** The Markdown files read as pages. */
  pages: ReadonlySet<string>;
  /** The other files: the assets. */
  assets: ReadonlySet<string>;
  /** The directories; the root is "". */
  dirs: ReadonlySet<string>;
  /** Whether the bundle declares 0.2 or earlier or no version: the fallback of §12.1 applies. */
  legacy: boolean;
};

export const INDEX_FILE = "index.md";
export const LOG_FILE = "log.md";

/** The schemes a link may lead to; every other scheme is rendered as text (`link-scheme`). */
export const LINK_SCHEMES: readonly string[] = ["http", "https", "mailto", "okf-bundle"];

/** The scheme of links between bundles of the instance. */
export const BUNDLE_SCHEME = "okf-bundle";

const SCHEME = /^([A-Za-z][A-Za-z0-9+.-]*):/;

export type Resolved =
  /** An absolute URL; `scheme` is lowercase, null for `//host`. */
  | { kind: "url"; url: string; scheme: string | null }
  /** `okf-bundle:<bundle>/<path>#<fragment>`, a page of another bundle of the instance. */
  | { kind: "bundle-link"; bundle: string; path: string; fragment: string | null; url: string }
  /** Only a fragment, `#anchor`, on the same page. */
  | { kind: "anchor"; fragment: string }
  /** A Markdown file of the bundle; a directory resolves to its `index.md`. */
  | { kind: "page"; file: string; fragment: string | null; fallback: boolean }
  /** Another file of the bundle. */
  | { kind: "asset"; file: string; fragment: string | null; fallback: boolean }
  /** A directory of the bundle without `index.md`: a level of the outline, no page. */
  | { kind: "directory"; dir: string; fragment: string | null }
  /** An in-bundle path that does not exist, or a value that cannot be decoded. */
  | { kind: "unresolved"; path: string; fragment: string | null }
  /** Outside the bundle root: never read from the file system. */
  | { kind: "external"; value: string }
  /** Into a file or directory whose name starts with a dot: not part of the bundle. */
  | { kind: "hidden"; path: string }
  /** Nothing: an empty value. */
  | { kind: "empty" };

/** The directory of a file of the bundle; "" for the root. */
export function dirOf(file: string): string {
  const d = path.posix.dirname(file);
  return d === "." ? "" : d;
}

/** Whether a path has a segment that starts with a dot. */
export function isHiddenPath(p: string): boolean {
  return p.split("/").some((s) => s.startsWith(".") && s !== "." && s !== "..");
}

const BUNDLE_LINK = /^okf-bundle:([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/([^#]*))?(?:#(.*))?$/i;

/** Parses `okf-bundle:<bundle>/<path>#<anchor>`, or null if the value has another form. */
export function parseBundleLink(
  value: string,
): { bundle: string; path: string; fragment: string | null } | null {
  const m = BUNDLE_LINK.exec(value.trim());
  if (!m) return null;
  let p: string;
  try {
    p = decodeURIComponent((m[2] ?? "").replace(/\/+$/, ""));
  } catch {
    return null;
  }
  if (p.split("/").some((s) => s === ".." || s.startsWith("."))) return null;
  return { bundle: m[1].toLowerCase(), path: p, fragment: m[3] || null };
}

/** Looks up a normalized in-bundle path. */
function lookUp(
  target: string,
  isDir: boolean,
  files: BundleFiles,
  fragment: string | null,
  fallback: boolean,
): Resolved {
  const index = target ? `${target}/${INDEX_FILE}` : INDEX_FILE;
  if (!isDir && target && files.pages.has(target)) {
    return { kind: "page", file: target, fragment, fallback };
  }
  if (!isDir && target && files.assets.has(target)) {
    return { kind: "asset", file: target, fragment, fallback };
  }
  if (files.dirs.has(target)) {
    return files.pages.has(index)
      ? { kind: "page", file: index, fragment, fallback }
      : { kind: "directory", dir: target, fragment };
  }
  return { kind: "unresolved", path: target, fragment };
}

/**
 * Resolves a value found in the file `from`. With `pathField`, the fallback of
 * §12.1 applies in a legacy bundle: a bare value that does not resolve from
 * the directory of its file is tried from the bundle root.
 */
export function resolve(
  from: string,
  value: string,
  files: BundleFiles,
  options: { pathField?: boolean } = {},
): Resolved {
  const v = value.trim();
  if (v === "") return { kind: "empty" };
  if (v.startsWith("//")) return { kind: "url", url: v, scheme: null };
  const scheme = SCHEME.exec(v);
  if (scheme) {
    const s = scheme[1].toLowerCase();
    if (s === BUNDLE_SCHEME) {
      const link = parseBundleLink(v);
      if (link) return { kind: "bundle-link", ...link, url: v };
    }
    return { kind: "url", url: v, scheme: s };
  }
  const hash = v.indexOf("#");
  const fragment = hash === -1 ? null : v.slice(hash + 1) || null;
  const beforeHash = hash === -1 ? v : v.slice(0, hash);
  const encoded = beforeHash.replace(/\?.*$/, "");
  if (encoded === "") {
    return fragment ? { kind: "anchor", fragment } : { kind: "empty" };
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(encoded);
  } catch {
    return { kind: "unresolved", path: encoded, fragment };
  }
  if (decoded.includes("\0") || decoded.includes("\\")) {
    return { kind: "unresolved", path: decoded, fragment };
  }
  const fromRoot = decoded.startsWith("/");
  const relative = fromRoot ? decoded.replace(/^\/+/, "") : decoded;
  const isDir = relative === "" || relative.endsWith("/") || /(^|\/)\.\.?$/.test(relative);

  const attempt = (base: string, fallback: boolean): Resolved => {
    const joined = path.posix.normalize(path.posix.join(base || ".", relative || "."));
    if (joined === ".." || joined.startsWith("../") || joined.startsWith("/")) {
      return { kind: "external", value: v };
    }
    const target = joined === "." || joined === "./" ? "" : joined.replace(/\/+$/, "");
    if (isHiddenPath(target)) return { kind: "hidden", path: target };
    return lookUp(target, isDir, files, fragment, fallback);
  };

  const first = attempt(fromRoot ? "" : dirOf(from), false);
  if (
    first.kind === "unresolved" &&
    options.pathField &&
    files.legacy &&
    !fromRoot &&
    dirOf(from) !== ""
  ) {
    const second = attempt("", true);
    if (second.kind === "page" || second.kind === "asset") return second;
  }
  return first;
}

/* --- Path fields -------------------------------------------------------- */

/** A path field as the index stores it. */
export type PathField = {
  raw: string;
  state:
    | "url"
    | "page"
    | "asset"
    | "directory"
    | "unresolved"
    | "external"
    | "hidden"
    /** Only for `sources[].resource`: a scope descriptor, shown as text. */
    | "descriptor";
  /** For `url`: the URL and its lowercase scheme (null for `//host`). */
  url?: string;
  scheme?: string | null;
  /** For `page`, `asset` and `directory`: the path in the bundle. */
  file?: string;
  /** For `page`: its pageId. */
  pageId?: string;
  /** For `asset`: the type under which the media route serves it, or null. */
  mediaType?: string | null;
  /** Whether it resolved only by the fallback of §12.1. */
  fallback?: boolean;
  /** For a `okf-bundle:` URL: the bundle and path it names. */
  bundleLink?: { bundle: string; path: string; fragment: string | null };
};

/** Turns a resolution into the stored shape of a path field. */
export function toPathField(
  raw: string,
  r: Resolved,
  pageIdOf: (file: string) => string,
): PathField {
  switch (r.kind) {
    case "url":
      return { raw, state: "url", url: r.url, scheme: r.scheme };
    case "bundle-link":
      return {
        raw,
        state: "url",
        url: r.url,
        scheme: BUNDLE_SCHEME,
        bundleLink: { bundle: r.bundle, path: r.path, fragment: r.fragment },
      };
    case "page":
      return {
        raw,
        state: "page",
        file: r.file,
        pageId: pageIdOf(r.file),
        fallback: r.fallback,
      };
    case "asset":
      return {
        raw,
        state: "asset",
        file: r.file,
        mediaType: mediaType(r.file),
        fallback: r.fallback,
      };
    case "directory":
      return { raw, state: "directory", file: r.dir };
    case "external":
      return { raw, state: "external" };
    case "hidden":
      return { raw, state: "hidden", file: r.path };
    case "unresolved":
    case "anchor":
    case "empty":
      return { raw, state: "unresolved" };
  }
}

/* --- Links -------------------------------------------------------------- */

/** How a link or an image is rendered, and which finding it gives. */
export type LinkDecision =
  /** An outside link with `http`, `https` or `mailto`. */
  | { render: "external"; href: string }
  /** A page of this bundle; the renderer builds the address from the index. */
  | { render: "page"; file: string; fragment: string | null }
  /** A page of another bundle (`okf-bundle:`). */
  | { render: "bundle"; bundle: string; path: string; fragment: string | null }
  /** An anchor on the same page. */
  | { render: "anchor"; fragment: string }
  /** A file of the bundle the media route serves. */
  | { render: "media"; file: string }
  /** Text without a link, with the reason. */
  | {
      render: "text";
      reason: "scheme" | "broken" | "outside" | "hidden" | "type" | "directory" | "empty";
      target: string;
    };

/** Decides how a link is rendered. The same decision gives the finding at the sync. */
export function decideLink(r: Resolved, raw: string): LinkDecision {
  switch (r.kind) {
    case "url":
      return r.scheme && ["http", "https", "mailto"].includes(r.scheme)
        ? { render: "external", href: r.url }
        : { render: "text", reason: "scheme", target: raw };
    case "bundle-link":
      return { render: "bundle", bundle: r.bundle, path: r.path, fragment: r.fragment };
    case "anchor":
      return { render: "anchor", fragment: r.fragment };
    case "page":
      return { render: "page", file: r.file, fragment: r.fragment };
    case "asset":
      return mediaType(r.file)
        ? { render: "media", file: r.file }
        : { render: "text", reason: "type", target: r.file };
    case "directory":
      return { render: "text", reason: "directory", target: raw };
    case "unresolved":
      return { render: "text", reason: "broken", target: raw };
    case "external":
      return { render: "text", reason: "outside", target: raw };
    case "hidden":
      return { render: "text", reason: "hidden", target: raw };
    case "empty":
      return { render: "text", reason: "empty", target: raw };
  }
}
