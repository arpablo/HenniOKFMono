import {
  describeRelease,
  pluginId,
  releaseInstructions,
} from "@okfmono/okf-next/plugin-release";
import { validVersion } from "@okfmono/okf-plugins/releases";
import { getBundle } from "@okfmono/okf-index/read";
import { currentScope } from "@okfmono/okf-index/scope";
import { pluginAddresses, pluginDownload } from "@okfmono/okf-next/plugins-route";
import { PLUGIN_FILES } from "@okfmono/okf-next/paths";
import { claudeMarketplace, installInstructions } from "@okfmono/okf-plugins/export";
import { releaseOrigin } from "./release-admin";
import {
  releaseFile,
  releaseFiles,
  releaseView,
  sourceBundles,
  storedArchive,
  storedCatalog,
  versionBundles,
  withReleases,
} from "./release-store";

const missing = () =>
  new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
/**
 * What must be visible for a reader to see a plugin: every bundle its files
 * come from (`sources`), or only the bundle it was made in (`bundle`), for a
 * caller that leaves out the hidden skills by itself.
 */
type SeenBy = "sources" | "bundle";
export function resolvePublished<T>(
  read: (
    db: import("better-sqlite3").Database,
    view: ReturnType<typeof visibleView>,
    base: string,
  ) => T,
  seenBy: SeenBy = "sources",
) {
  const base = releaseOrigin();
  if (!base) return null;
  try {
    return withReleases(releaseFile(), false, (db) =>
      db.transaction(() => {
        const view = visibleView(releaseView(db), seenBy);
        return view.market && view.origin === base ? read(db, view, base) : null;
      })(),
    );
  } catch {
    return null;
  }
}
/**
 * The releases as the reader of the request may see them. A plugin is left
 * out when the admin hid its bundle from the reader, as the bundle itself is
 * (`@okfmono/okf-next/bundle-visibility`), or a bundle that one of its skills
 * or references comes from. It is left out whole: its archive is approved and
 * named by its digest, so there is no second one without the hidden part. The
 * archive of the whole marketplace then holds more than the reader may see, so
 * it is offered only to a reader who sees every plugin (`whole`).
 */
function visibleView(view: ReturnType<typeof releaseView>, seenBy: SeenBy) {
  const sees = seesBundles();
  const sources = new Map(view.rows.map((r) => [r.id, sourceBundles(r)]));
  const out = new Set(
    view.plugins
      .filter((p) => {
        const from = sources.get(p.name)!;
        return !sees(seenBy === "sources" ? from : [[p.bundle, from.get(p.bundle) ?? null]]);
      })
      .map((p) => p.name),
  );
  return {
    ...view,
    sees,
    sources,
    whole: out.size === 0,
    plugins: view.plugins.filter((p) => !out.has(p.name)),
    rows: view.rows.filter((r) => !out.has(r.id)),
  };
}
/**
 * Whether the reader sees every one of some bundles of a release. The scope
 * judges the stored directory, so that the level the admin set also holds for
 * a bundle that left the library or got another slug. Without a stored
 * directory only a bundle of the library can be judged: any other is hidden.
 */
function seesBundles() {
  const scope = currentScope();
  return (bundles: Iterable<readonly [slug: string, directory: string | null]>) => {
    if (!scope) return true;
    try {
      return [...bundles].every(([slug, directory]) =>
        directory === null ? getBundle(slug) !== null : scope({ slug, directory }),
      );
    } catch {
      return false;
    }
  };
}
function selected(view: ReturnType<typeof visibleView>, base: string, id: string) {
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
        // An earlier version may hold pages of a bundle the current one does without.
        const bundles = versionBundles(db, file, version);
        if (!bundles || !view.sees(bundles)) return missing();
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
      if (file === PLUGIN_FILES.archive) {
        if (!view.whole) return missing();
        return pluginDownload(request, storedCatalog(db), view.market.name + ".zip");
      }
      if (!file.endsWith(".zip") || !selected(view, base, file.slice(0, -4))) return missing();
      const bytes = storedArchive(db, file.slice(0, -4), null, "plugin");
      return bytes ? pluginDownload(request, bytes, file) : missing();
    }) ?? missing()
  );
}
