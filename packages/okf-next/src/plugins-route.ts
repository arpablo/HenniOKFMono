import type { BundleRow } from "@okfmono/okf-index/read";
import {
  type MarketplaceInfo,
  type PluginAddresses,
  claudeMarketplace,
  installInstructions,
  marketplaceArchive,
  pluginArchive,
  sha256,
} from "@okfmono/okf-plugins/export";
import { pluginsOf } from "@okfmono/okf-plugins/plugins";
import { PLUGIN_FILES, PLUGINS_PATH, pluginArchivePath } from "./paths";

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
 * The plugins of the bundles for the App Router: the skills and plugins of
 * the OKF Structured Concept Profile as plugins for Claude Code and Codex.
 * One route with one file name:
 *
 * - `marketplace.json`: the marketplace of Claude Code, added by its
 *   address. Every plugin in it is an archive of this route with its digest.
 * - `marketplace.zip`: the marketplace as a directory, for Codex and for
 *   Claude Code from the disk.
 * - `<plugin>.zip`: one plugin.
 * - `install.md`: how an agent loads a plugin, with the plugins of now.
 *
 * Everything is made at the request from the index, so it is as current as
 * the bundles, and every address in it is the configured origin.
 * Open like the pages: a plugin holds only what the pages of its bundle
 * show.
 *
 * - `app/plugins/[file]/route.ts`: `export const { GET } = pluginsRoute({ load })`
 */

export type PluginsRouteOptions = {
  /** The bundles in their order and the marketplace; null while the application has no bundles. */
  load: () => Promise<{ bundles: readonly BundleRow[]; marketplace: MarketplaceInfo } | null>;
};

type Params = { params: Promise<{ file: string }> };

const notFound = () =>
  new Response("Not found.", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-content-type-options": "nosniff",
    },
  });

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

export function pluginsRoute(options: PluginsRouteOptions) {
  return {
    async GET(request: Request, { params }: Params): Promise<Response> {
      const file = decodeURIComponent((await params).file);
      const base = pluginOrigin(request.headers.get("host") ?? new URL(request.url).host);
      if (!base) return notFound();
      const loaded = await options.load();
      if (!loaded) return notFound();
      const ctx = { base };
      const plugins = pluginsOf(loaded.bundles);
      if (file === PLUGIN_FILES.marketplace) {
        return Response.json(
          claudeMarketplace(
            loaded.marketplace,
            plugins,
            ctx,
            (p) => `${ctx.base}${pluginArchivePath(p.name)}`,
          ),
          { headers: { "cache-control": "no-cache" } },
        );
      }
      if (file === PLUGIN_FILES.install) {
        return new Response(
          installInstructions(loaded.marketplace, plugins, ctx, pluginAddresses(ctx.base)),
          {
            headers: {
              "content-type": "text/markdown; charset=utf-8",
              "cache-control": "no-cache",
            },
          },
        );
      }
      if (file === PLUGIN_FILES.archive) {
        return pluginDownload(
          request,
          marketplaceArchive(loaded.marketplace, plugins, ctx),
          `${loaded.marketplace.name}.zip`,
        );
      }
      const plugin = file.endsWith(".zip")
        ? plugins.find((p) => `${p.name}.zip` === file)
        : undefined;
      return plugin ? pluginDownload(request, pluginArchive(plugin, ctx), file) : notFound();
    },
  };
}
