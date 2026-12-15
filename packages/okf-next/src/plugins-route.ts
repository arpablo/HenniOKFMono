import { type PluginAddresses, sha256 } from "@okfmono/okf-plugins/export";
import { PLUGIN_FILES, PLUGINS_PATH } from "./paths";

/** Only a local preview may use HTTP or omit the configured origin. */
export function pluginOrigin(host: string | null): string | null {
  const configured = process.env.OKF_URL?.trim();
  if (!configured && (process.env.NODE_ENV === "production" || !host)) return null;
  try {
    const url = new URL(configured || `http://${host}`);
    if (!/^[a-z0-9.:[\]-]+$/i.test(url.host)) return null;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash)
      return null;
    if (configured && url.protocol === "https:") return url.origin;
    return local && url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * What the routes of the plugins share in the App Router: the origin of
 * their addresses, the addresses an agent fetches and the answer with a
 * zip file. The application decides what it serves: the OKF Viewer serves
 * the releases an admin approved.
 */

/** A zip file to download. The tag is its digest: an agent can ask whether it changed. */
export function pluginDownload(request: Request, data: Buffer, name: string): Response {
  const tag = `"${sha256(data)}"`;
  const headers = { etag: tag, "cache-control": "no-cache" };
  if (request.headers.get("if-none-match") === tag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(new Uint8Array(data), {
    headers: {
      ...headers,
      "content-type": "application/zip",
      "content-length": String(data.length),
      "content-disposition": `attachment; filename="${name}"`,
      "x-content-type-options": "nosniff",
    },
  });
}

/** The addresses an agent fetches, below a base address. */
export function pluginAddresses(base: string): PluginAddresses {
  return {
    marketplace: `${base}${PLUGINS_PATH}/${PLUGIN_FILES.marketplace}`,
    archive: `${base}${PLUGINS_PATH}/${PLUGIN_FILES.archive}`,
    page: `${base}${PLUGINS_PATH}`,
  };
}
