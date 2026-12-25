import path from "node:path";
import { isSlug } from "@okfmono/okf/slug";
import { pageRelations } from "@okfmono/okf-index/profile";
import {
  type BundleRow,
  getBundle,
  getPage,
  listFindings,
  listPages,
  readPageSource,
} from "@okfmono/okf-index/read";
import {
  type ExportContext,
  type MarketplaceInfo,
  descriptionHint,
  pluginFiles,
  rewriteLinks,
  sha256,
  singlePluginMarketplace,
} from "./export";
import { type Plugin, NAME_LENGTH, pluginCandidates } from "./plugins";
import { zipFiles, ZipRejected } from "@okfmono/okf/zip-writer";

export type ReleaseFinding = {
  code:
    | "collision"
    | "reserved-name"
    | "invalid-mcp"
    | "invalid-version"
    | "empty-plugin"
    | "missing-source"
    | "stale-source"
    | "unresolved-relation"
    | "broken-link"
    | "invalid-archive"
    | "invalid-origin";
  bundle: string;
  file: string;
  detail: string;
};
/**
 * What makes a skill hard to find for an agent. It stops no approval: an agent
 * chooses a skill by its description, and gets the title in its place or a
 * description that is cut.
 */
export type ReleaseHint = {
  code: "missing-description" | "long-description";
  bundle: string;
  file: string;
};
type Artifact = { bytes: Buffer; sha256: string };
export type ReleaseReview = {
  id: string;
  version: string;
  /** The plugin as the index gives it, also when a finding stops the approval. */
  definition: Plugin;
  hints: ReleaseHint[];
} & (
  | { ok: false; findings: ReleaseFinding[] }
  | {
      ok: true;
      files: Record<string, string>;
      fingerprint: string;
      sources: string[];
      sourceHashes: Record<string, string>;
      /** The source-qualified directory of every bundle the files come from, by slug. */
      sourceBundles: Record<string, string>;
      plugin: Artifact;
      marketplace: Artifact;
    }
);

// Claude Code marketplace reference. Our slug format already excludes punctuation aliases.
const reserved = new Set([
  "marketplace",
  "claude-code-marketplace",
  "claude-code-plugins",
  "claude-plugins-official",
  "anthropic-marketplace",
  "anthropic-plugins",
  "agent-skills",
  "anthropic-agent-skills",
  "life-sciences",
  "knowledge-work-plugins",
  "claude-for-legal",
  "claude-for-financial-services",
  "financial-services-plugins",
  "first-party-plugins",
  "claude-tag-plugins",
  "claude-community",
  "claude-plugins-community",
  "healthcare",
  "anthropic-plugin-directory",
  "claude-plugin-directory",
  "inline",
  "builtin",
  "skills-dir",
  "synced",
  "claude-plugin-test",
]);
const reservedName = (name: string) =>
  reserved.has(name) || /^(official-claude-plugins|claude-plugins-v[0-9]+)$/.test(name);
// SemVer core and optional prerelease/build identifiers. Numeric prerelease
// identifiers follow the same leading-zero rule as the three core numbers.
export function validVersion(version: string) {
  const match =
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(
      version,
    );
  return !!match && !match[4]?.split(".").some((part) => /^0\d+$/.test(part));
}

/**
 * A release names its own addresses, so its origin is a bare origin over
 * HTTPS. This computer may use HTTP, for a preview and for tests.
 */
export function releaseOriginValid(base: string): boolean {
  try {
    const url = new URL(base);
    if (url.origin !== base) return false;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return url.protocol === "https:" || (local && url.protocol === "http:");
  } catch {
    return false;
  }
}

const artifact = (files: Record<string, string>): Artifact => {
  const bytes = zipFiles(files);
  return { bytes, sha256: sha256(bytes) };
};

// Validate links after rewriting, including links in reference files.
function brokenLinks(
  files: Record<string, string>,
  report: (file: string, url: string) => void,
) {
  for (const [file, text] of Object.entries(files)) {
    if (!file.startsWith("skills/") || !file.endsWith(".md")) continue;
    rewriteLinks(text, (url) => {
      if (!/^(https?:|mailto:|#)/i.test(url)) {
        const target = path.posix.join(path.posix.dirname(file), url.split(/[?#]/)[0]);
        if (url.startsWith("/") || !Object.hasOwn(files, target)) report(file, url);
      }
      return null;
    });
  }
}

type Source = { bundle: string; pageId: string; file: string };
const key = (page: Source) => `${page.bundle}/${page.file}`;

/** Review only. Nothing is published or persisted by this operation.
 * Supply the whole library to catch collisions before any filtering.
 * The caller supplies assigned versions. The first legacy candidate starts at 1.0.0.
 */
export function reviewReleases(
  bundles: readonly BundleRow[],
  info: MarketplaceInfo,
  ctx: ExportContext,
  versions: ReadonlyMap<string, string> = new Map(),
): ReleaseReview[] {
  // Report configuration errors with the other findings for each candidate.
  const validOrigin = releaseOriginValid(ctx.base);
  const relations = new Map<string, ReturnType<typeof pageRelations>>();
  function relationsFor(bundle: string, pageId: string) {
    const key = `${bundle}/${pageId}`;
    if (!relations.has(key)) relations.set(key, pageRelations(bundle, pageId));
    return relations.get(key)!;
  }
  const candidates = bundles.flatMap((bundle) => pluginCandidates(bundle, relationsFor));
  const counts = new Map<string, number>();
  for (const { name } of candidates) counts.set(name, (counts.get(name) ?? 0) + 1);
  const issues = new Map<string, ReturnType<typeof listFindings>>();
  const directories = new Map(bundles.map((b) => [b.slug, b.directory]));
  const roots = new Map<string, Source>();
  for (const b of bundles) {
    const root = listPages(b.slug).find((p) => p.file === "index.md");
    if (root) roots.set(b.slug, root);
  }
  return candidates.map((candidate) => {
    const id = candidate.name;
    const version = versions.get(id) ?? "1.0.0";
    const plugin: Plugin = { ...candidate, version };
    const findings: ReleaseFinding[] = [];
    const origin = plugin.page ?? { bundle: plugin.bundle, file: "index.md" };
    function report(code: ReleaseFinding["code"], detail: string, page = origin) {
      findings.push({ code, bundle: page.bundle, file: page.file, detail });
    }
    const hints = plugin.skills.flatMap((s): ReleaseHint[] => {
      const code = descriptionHint(s);
      return code ? [{ code, bundle: s.bundle, file: s.file }] : [];
    });
    const failed = (): ReleaseReview => ({
      ok: false,
      id,
      version,
      definition: plugin,
      hints,
      findings,
    });
    if (!validOrigin)
      report("invalid-origin", "Set OKF_URL to the HTTPS origin of the viewer.");
    if (counts.get(id)! > 1) report("collision", `Choose a unique id for ${id}.`);
    for (const name of [id, info.name]) {
      if (!isSlug(name, NAME_LENGTH) || reservedName(name))
        report("reserved-name", `Choose a different name for ${name}.`);
    }
    if (reservedName(`${info.name}-${id}`))
      report("reserved-name", "Change the combined marketplace name.");
    if (!validVersion(version)) report("invalid-version", "Assign a valid semantic version.");
    if (!plugin.skills.length) report("empty-plugin", "Link at least one skill.");
    const pages = new Map<string, Source>();
    function add(page: Source) {
      const root = roots.get(page.bundle);
      if (root) pages.set(key(root), root);
      pages.set(key(page), page);
    }
    if (plugin.page) add(plugin.page);
    for (const skill of plugin.skills) {
      if (skill.mcp === "invalid")
        report(
          "invalid-mcp",
          "Set x-okf-mcp to optional or required, or omit it for offline use.",
          skill,
        );
      add(skill);
      for (const reference of skill.references) add(reference);
    }
    const bodies = new Map<string, string>();
    const hashes = new Map<string, string>();
    function read(page: Source) {
      const bundle = getBundle(page.bundle);
      const row = getPage(page.bundle, page.pageId);
      try {
        const source = bundle && row && row.file === page.file && readPageSource(bundle, row);
        if (!source)
          report("missing-source", "Restore the source and refresh the index.", page);
        else if (source.changed)
          report("stale-source", "Refresh the index before review.", page);
        else return source;
      } catch {
        report("missing-source", "Check source permissions and refresh the index.", page);
      }
    }
    for (const [name, page] of pages) {
      const source = read(page);
      if (!source) continue;
      bodies.set(name, source.body);
      hashes.set(name, sha256(Buffer.from(source.raw)));
      if (!issues.has(page.bundle)) issues.set(page.bundle, listFindings(page.bundle));
      for (const issue of issues.get(page.bundle)!) {
        if (
          issue.file === page.file &&
          ["scp-relation-target", "scp-relation-shape"].includes(issue.code)
        )
          report("unresolved-relation", issue.text, page);
      }
      for (const r of relationsFor(page.bundle, page.pageId)) {
        if (
          !r.inverse &&
          (r.type === "contains" || r.type === "requires") &&
          r.target.kind === "id"
        )
          report("unresolved-relation", `Resolve ${r.type} target ${r.target.id}.`, page);
      }
    }
    if (findings.length) return failed();
    const files = pluginFiles(plugin, ctx, bodies);
    for (const skill of plugin.skills) {
      const root = `skills/${skill.name}`;
      if (!Object.hasOwn(files, `${root}/SKILL.md`))
        report("invalid-archive", "Restore the exported skill.", skill);
      for (const ref of skill.references) {
        if (!Object.hasOwn(files, `${root}/references/${ref.name}.md`))
          report("invalid-archive", "Restore the exported reference.", ref);
      }
    }
    brokenLinks(files, (file, url) => report("broken-link", `Repair ${url} in ${file}.`));
    if (findings.length) return failed();
    try {
      const archive = artifact(files);
      const marketplace = artifact(singlePluginMarketplace(info, plugin, ctx, files));
      // A refresh or source change during packaging must invalidate both artifacts.
      for (const [name, page] of pages) {
        const current = read(page);
        if (current && sha256(Buffer.from(current.raw)) !== hashes.get(name))
          report("stale-source", "Source changed during review.", page);
      }
      if (findings.length) return failed();
      const fingerprint = sha256(
        Buffer.from(
          JSON.stringify([
            "okf-release-v1",
            ctx.base,
            info.name,
            info.owner,
            info.description,
            id,
            [...hashes],
            // Include rewritten links and selected output paths, independent of the assigned version.
            Object.entries(files)
              .filter(([file]) => file.startsWith("skills/"))
              .map(([file, text]) => [file, sha256(Buffer.from(text))]),
          ]),
        ),
      );
      return {
        ok: true,
        id,
        version,
        hints,
        definition: plugin,
        files,
        fingerprint,
        sources: [...pages.keys()],
        sourceHashes: Object.fromEntries(hashes),
        sourceBundles: Object.fromEntries(
          [...pages.values()].map((page) => [page.bundle, directories.get(page.bundle)!]),
        ),
        plugin: archive,
        marketplace,
      };
    } catch (error) {
      if (!(error instanceof ZipRejected)) throw error;
      report("invalid-archive", error.message);
      return failed();
    }
  });
}
