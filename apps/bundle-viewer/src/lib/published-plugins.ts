import { pluginAddresses, pluginDownload, pluginOrigin } from "@okfmono/okf-next/plugins-route";
import { PLUGIN_FILES } from "@okfmono/okf-next/paths";
import { claudeMarketplace, installInstructions } from "@okfmono/okf-plugins/export";
import { extensionActive } from "./extensions";
import {
  releaseFile,
  releaseMode,
  releaseView,
  storedArchive,
  storedCatalog,
  withReleases,
} from "./release-store";

const missing = () =>
  new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
export function publishedList(base: string) {
  try {
    return withReleases(releaseFile(), false, (db) =>
      db.transaction(() => {
        const view = releaseView(db);
        return view.origin === base && view.market
          ? { market: view.market, plugins: view.plugins, states: view.rows }
          : null;
      })(),
    );
  } catch {
    return null;
  }
}

type Target = { file: string; version?: string; artifact?: string };
/** Every request, including a conditional one, uses a single snapshot of the current policy. */
export function publishedDownload(request: Request, target: Target) {
  const base = pluginOrigin(null);
  if (!base || releaseMode() !== "managed" || !extensionActive("skills")) return missing();
  try {
    return withReleases(releaseFile(), false, (db) =>
      db.transaction(() => {
        const view = releaseView(db);
        if (!view.market || view.origin !== base) return missing();
        const { file, version, artifact } = target;
        if (version !== undefined) {
          if (artifact !== "plugin.zip" && artifact !== "marketplace.zip") return missing();
          const bytes = storedArchive(
            db,
            file,
            version,
            artifact === "plugin.zip" ? "plugin" : "marketplace",
          );
          return bytes
            ? pluginDownload(request, bytes, `${file}-${version}-${artifact}`)
            : missing();
        }
        const headers = { "cache-control": "no-cache" };
        if (file === PLUGIN_FILES.marketplace) {
          const hashes = new Map(view.rows.map((r) => [r.id, r.pluginHash]));
          const catalog = claudeMarketplace(
            view.market,
            view.plugins,
            { base },
            (p) => `${base}/plugins/${p.name}/${p.version}/plugin.zip`,
            (p) => hashes.get(p.name)!,
          );
          return Response.json(
            {
              ...catalog,
              renames: view.renames,
              ...(view.force ? { forceRemoveDeletedPlugins: true } : {}),
            },
            { headers },
          );
        }
        if (file === PLUGIN_FILES.install)
          return new Response(
            installInstructions(view.market, view.plugins, { base }, pluginAddresses(base)),
            { headers: { ...headers, "content-type": "text/markdown; charset=utf-8" } },
          );
        if (file === PLUGIN_FILES.archive)
          return pluginDownload(request, storedCatalog(db), view.market.name + ".zip");
        if (!file.endsWith(".zip")) return missing();
        const bytes = storedArchive(db, file.slice(0, -4), null, "plugin");
        return bytes ? pluginDownload(request, bytes, file) : missing();
      })(),
    );
  } catch {
    return missing();
  }
}
