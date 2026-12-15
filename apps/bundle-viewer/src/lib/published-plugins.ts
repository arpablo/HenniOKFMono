import {
  describeRelease,
  pluginId,
  releaseInstructions,
} from "@okfmono/okf-next/plugin-release";
import { validVersion } from "@okfmono/okf-plugins/releases";
import { pluginAddresses, pluginDownload, pluginOrigin } from "@okfmono/okf-next/plugins-route";
import { PLUGIN_FILES } from "@okfmono/okf-next/paths";
import { claudeMarketplace, installInstructions } from "@okfmono/okf-plugins/export";
import { extensionActive } from "./extensions";
import {
  releaseFile,
  releaseFiles,
  releaseMode,
  releaseView,
  storedArchive,
  storedCatalog,
  withReleases,
} from "./release-store";

const missing = () =>
  new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
function resolvePublished<T>(
  read: (
    db: import("better-sqlite3").Database,
    view: ReturnType<typeof releaseView>,
    base: string,
  ) => T,
) {
  const base = pluginOrigin(null);
  if (
    !base?.startsWith("https://") ||
    releaseMode() !== "managed" ||
    !extensionActive("skills")
  )
    return null;
  try {
    return withReleases(releaseFile(), false, (db) =>
      db.transaction(() => {
        const view = releaseView(db);
        return view.market && view.origin === base ? read(db, view, base) : null;
      })(),
    );
  } catch {
    return null;
  }
}
function selected(view: ReturnType<typeof releaseView>, base: string, id: string) {
  if (!pluginId(id) || !view.market) return null;
  const plugin = view.plugins.find((p) => p.name === id);
  const row = view.rows.find((r) => r.id === id);
  return plugin && row
    ? { plugin, descriptor: describeRelease(base, view.market, plugin, row), base }
    : null;
}
export function publishedList() {
  return resolvePublished((_, view) => ({
    market: view.market!,
    plugins: view.plugins,
    states: view.rows,
  }));
}
export function publishedPlugin(id: string) {
  return resolvePublished((_, view, base) => selected(view, base, id));
}
export function pluginLanding(id: string) {
  return resolvePublished((db, view, base) => {
    const current = selected(view, base, id);
    if (!current) return null;
    const d = current.descriptor;
    return { ...current, files: releaseFiles(db, id, d.version, d.artifacts.plugin.sha256) };
  });
}
export function pluginDocument(id: string, format: "json" | "md") {
  const result = publishedPlugin(id);
  if (!result) return missing();
  const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
  return format === "json"
    ? Response.json(result.descriptor, { headers })
    : new Response(releaseInstructions(result.descriptor), {
        headers: { ...headers, "content-type": "text/markdown; charset=utf-8" },
      });
}
type Target = { file: string; version?: string; artifact?: string };
export function publishedDownload(request: Request, target: Target) {
  return (
    resolvePublished((db, view, base) => {
      if (!view.market) return missing();
      const { file, version, artifact } = target;
      if (version !== undefined) {
        if (artifact !== "plugin.zip" && artifact !== "marketplace.zip") return missing();
        const current = selected(view, base, file);
        if (!current) return missing();
        if (version === "latest") {
          if (artifact !== "plugin.zip") return missing();
          return new Response(null, {
            status: 307,
            headers: {
              location: current.descriptor.artifacts.plugin.url,
              "cache-control": "no-store",
            },
          });
        }
        if (!validVersion(version)) return missing();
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
      if (!file.endsWith(".zip") || !selected(view, base, file.slice(0, -4))) return missing();
      const bytes = storedArchive(db, file.slice(0, -4), null, "plugin");
      return bytes ? pluginDownload(request, bytes, file) : missing();
    }) ?? missing()
  );
}
