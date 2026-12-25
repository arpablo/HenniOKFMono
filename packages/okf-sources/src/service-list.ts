import { SLUG } from "@okfmono/okf/slug";
import { FetchError } from "./contract.ts";

/**
 * What a web service answers, as version 1 of its interface: the list of
 * its bundles and, for a bundle delivered as a directory, the list of its
 * files. This module only reads and checks these texts; `service.ts`
 * fetches them. A list that breaks a rule is refused as a whole, so that a
 * faulty answer never removes a bundle. Fields it does not know are
 * ignored, so that a service may deliver more.
 */

/** The version of the interface this package speaks. */
export const SERVICE_INTERFACE = 1;

/** The header with which a service names the version it really delivered. */
export const VERSION_HEADER = "okf-bundle-version";

export const BUNDLE_FORMATS = ["directory", "zip"] as const;
export type BundleFormat = (typeof BUNDLE_FORMATS)[number];

export const SERVICE_LIST_LIMITS = { bundles: 100, id: 100, version: 200, path: 1000 } as const;

/** A bundle as the list of a service names it. */
export type ListedBundle = {
  id: string;
  version: string;
  format: BundleFormat;
  /** The zip file or the list of files, resolved and on the server of the list. */
  url: URL;
  /** When it last changed, ISO, only to show; null when not given or no time. */
  changedAt: string | null;
};

export type ServiceList = {
  /** The name and version of the converter, only to show; null when not given. */
  producer: string | null;
  bundles: ListedBundle[];
};

/** A file of a bundle delivered as a directory. */
export type ListedFile = { path: string; size: number; sha256: string; url: URL };

function objectIn(json: string, what: string): Record<string, unknown> {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new FetchError(`${what} is not JSON.`);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new FetchError(`${what} is no JSON object.`);
  }
  return data as Record<string, unknown>;
}

/**
 * An address a service gives, resolved from the address it was given at.
 * It must stay on the same server (scheme, host and port), so that the
 * token never reaches another one.
 */
function addressIn(value: unknown, from: URL, what: string): URL {
  let url: URL | null = null;
  if (typeof value === "string" && value.trim() !== "") {
    try {
      url = new URL(value.trim(), from);
    } catch {
      // Named below.
    }
  }
  if (!url) throw new FetchError(`${what} is no address.`);
  if (url.origin !== from.origin || url.username || url.password) {
    throw new FetchError(`${what} leads to another server than the list.`);
  }
  url.hash = "";
  return url;
}

/** A version as a service gives it, or null when it is none. */
export function versionIn(value: unknown): string | null {
  const version = typeof value === "string" ? value.trim() : "";
  return version && version.length <= SERVICE_LIST_LIMITS.version ? version : null;
}

function instantIn(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return null;
  const at = new Date(value);
  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}

/** Reads the list of bundles, fetched from `from`; throws a `FetchError` when it breaks a rule. */
export function parseServiceList(json: string, from: URL): ServiceList {
  const raw = objectIn(json, "The list of bundles");
  if (raw.interface !== SERVICE_INTERFACE) {
    throw new FetchError(
      `The list of bundles does not name "interface": ${SERVICE_INTERFACE}, the version this viewer reads.`,
    );
  }
  if (!Array.isArray(raw.bundles)) {
    throw new FetchError('The list of bundles needs the list "bundles".');
  }
  if (raw.bundles.length > SERVICE_LIST_LIMITS.bundles) {
    throw new FetchError(`The service lists more than ${SERVICE_LIST_LIMITS.bundles} bundles.`);
  }
  const ids = new Set<string>();
  const bundles = raw.bundles.map((entry: unknown, i): ListedBundle => {
    const b = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const { id } = b;
    if (typeof id !== "string" || id.length > SERVICE_LIST_LIMITS.id || !SLUG.test(id)) {
      throw new FetchError(
        `The bundle no. ${i + 1} of the list needs an id of lowercase letters, digits and hyphens.`,
      );
    }
    if (ids.has(id)) throw new FetchError(`The id ${id} stands more than once in the list.`);
    ids.add(id);
    const version = versionIn(b.version);
    if (!version) {
      throw new FetchError(
        `The bundle ${id} needs a version, a text of at most ${SERVICE_LIST_LIMITS.version} characters.`,
      );
    }
    if (!BUNDLE_FORMATS.includes(b.format as BundleFormat)) {
      throw new FetchError(`The bundle ${id} needs a format: ${BUNDLE_FORMATS.join(" or ")}.`);
    }
    return {
      id,
      version,
      format: b.format as BundleFormat,
      url: addressIn(b.url, from, `The url of the bundle ${id}`),
      changedAt: instantIn(b.changedAt),
    };
  });
  const producer = typeof raw.producer === "string" ? raw.producer.trim().slice(0, 200) : "";
  return { producer: producer || null, bundles };
}

/** Whether the path of a file is relative and stays inside its bundle. */
export function filePathAllowed(p: unknown): p is string {
  if (typeof p !== "string" || p.length > SERVICE_LIST_LIMITS.path) return false;
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f]/.test(p)) return false;
  return p.split("/").every((s) => s !== "" && s !== "." && s !== "..");
}

/**
 * Reads the list of the files of a bundle, fetched from `from`. The files
 * lie relative to it, or below its `base`. Throws a `FetchError` when it
 * breaks a rule or exceeds a limit.
 */
export function parseFileList(
  json: string,
  from: URL,
  limits: { entries: number; bytes: number },
): ListedFile[] {
  const raw = objectIn(json, "The list of files");
  if (!Array.isArray(raw.files)) {
    throw new FetchError('The list of files needs the list "files".');
  }
  if (raw.files.length > limits.entries) {
    throw new FetchError(`The list of files names more than ${limits.entries} files.`);
  }
  let base = from;
  if (raw.base !== undefined) {
    base = addressIn(raw.base, from, "The base of the files");
    if (!base.pathname.endsWith("/")) base.pathname += "/";
  }
  const paths = new Set<string>();
  let bytes = 0;
  return raw.files.map((entry: unknown, i) => {
    const f = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    if (!filePathAllowed(f.path)) {
      throw new FetchError(
        `The file no. ${i + 1} of the list needs a path that is relative and stays inside the bundle.`,
      );
    }
    if (paths.has(f.path)) {
      throw new FetchError(`The file ${f.path} stands more than once in the list.`);
    }
    paths.add(f.path);
    if (typeof f.size !== "number" || !Number.isSafeInteger(f.size) || f.size < 0) {
      throw new FetchError(`The file ${f.path} needs its size in bytes.`);
    }
    bytes += f.size;
    if (bytes > limits.bytes) {
      throw new FetchError(`The files are larger than ${limits.bytes} bytes together.`);
    }
    if (typeof f.sha256 !== "string" || !/^[0-9a-f]{64}$/i.test(f.sha256)) {
      throw new FetchError(`The file ${f.path} needs its SHA-256 in hex.`);
    }
    // Each part is encoded, so that a "?", a "#" or a "%" stays part of the name.
    // The "./" keeps a first part with a colon from being read as a scheme.
    const url = new URL(`./${f.path.split("/").map(encodeURIComponent).join("/")}`, base);
    return { path: f.path, size: f.size, sha256: f.sha256.toLowerCase(), url };
  });
}
