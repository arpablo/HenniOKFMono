import { createHash } from "node:crypto";
import type { Nodes } from "mdast";
import { parseBody } from "@okfmono/okf/markdown";
import { type BundleFiles, dirOf, resolve } from "@okfmono/okf/resolve";
import { bundleHrefOf, mediaHrefOf, pageHrefOf } from "@okfmono/okf-index/config";
import {
  getBundle,
  getPage,
  listMedia,
  listPages,
  readPageSource,
} from "@okfmono/okf-index/read";
import type { Plugin, PluginPage, PluginReference, PluginSkill } from "./plugins";
import { zipFiles } from "./zip";

/**
 * The files of a plugin and of a marketplace, for Claude Code and for Codex.
 *
 * One directory serves both agents: `.claude-plugin/plugin.json` is the
 * manifest of Claude Code, `plugin.json` at the root and
 * `.codex-plugin/plugin.json` are the manifests of Codex, and both find the
 * skills under `skills/<name>/SKILL.md`. A skill is the body of its concept
 * with the front matter of a skill; the concepts it requires lie beside it
 * under `references/`. Links to them lead there, every other link of the
 * bundle leads to the page of the application, so that nothing in a plugin
 * points into the void.
 *
 * Nothing here depends on the time: the same bundles under the same address
 * give the same bytes.
 */

/** Where the application is reached, without a slash at the end: every address in a plugin starts here. */
export type ExportContext = { base: string };

/** The marketplace: the name an agent registers, and what people see. */
export type MarketplaceInfo = {
  /** Letters, digits, `.`, `_` and `-`; an agent writes it after the `@` of a plugin. */
  name: string;
  title: string;
  /** Who offers it, as a name. */
  owner: string;
  description: string;
};

/** The longest description of a skill, as the agents take it. */
export const DESCRIPTION_LENGTH = 1024;

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const pageUrl = (ctx: ExportContext, p: { bundle: string; route: string }, fragment?: string) =>
  `${ctx.base}${pageHrefOf(p.bundle, p.route, fragment ?? null)}`;

/** What a plugin says of itself in one sentence. */
export function pluginDescription(plugin: Plugin): string {
  return oneLine(
    plugin.description ??
      (plugin.kind === "bundle"
        ? `The skills of the bundle ${plugin.bundleTitle}.`
        : `The skills of ${plugin.title}.`),
  );
}

/** When a skill applies: its description, or its title when it has none. */
export function skillDescription(skill: PluginPage): string {
  const text = oneLine(skill.description ?? skill.title);
  return text.length > DESCRIPTION_LENGTH ? `${text.slice(0, DESCRIPTION_LENGTH - 1)}…` : text;
}

/* --- Links ---------------------------------------------------------------------- */

type Edit = { start: number; end: number; text: string };

/** A link target as Markdown takes it: in angle brackets when it holds a space or a bracket. */
const destination = (url: string) => (/[\s()<>]/.test(url) ? `<${encodeURI(url)}>` : url);

/**
 * The body with other link targets. `map` gets every target of a link, an
 * image and a reference definition as written and returns the new one, or
 * null to keep it. A target that cannot be found again in the text stays.
 */
export function rewriteLinks(body: string, map: (url: string) => string | null): string {
  const edits: Edit[] = [];
  const visit = (node: Nodes) => {
    if (
      (node.type === "link" || node.type === "image" || node.type === "definition") &&
      node.position?.start.offset !== undefined &&
      node.position.end.offset !== undefined &&
      node.url !== ""
    ) {
      const next = map(node.url);
      if (next !== null && next !== node.url) {
        const from = node.position.start.offset;
        const slice = body.slice(from, node.position.end.offset);
        const after = slice.lastIndexOf(node.type === "definition" ? "]:" : "](");
        const at = after === -1 ? -1 : slice.indexOf(node.url, after);
        if (at !== -1) {
          const start = from + at;
          edits.push({ start, end: start + node.url.length, text: destination(next) });
        }
      }
    }
    if ("children" in node) for (const child of node.children) visit(child);
  };
  visit(parseBody(body));
  let out = body;
  for (const e of edits.sort((a, b) => b.start - a.start)) {
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  }
  return out;
}

/** What the resolver knows of a bundle, from the index. Kept for one export. */
function bundleFiles(slug: string, cache: Map<string, BundleFiles>): BundleFiles {
  const known = cache.get(slug);
  if (known) return known;
  const pages = new Set(listPages(slug).map((p) => p.file));
  const assets = new Set(listMedia(slug).map((m) => m.path));
  const dirs = new Set<string>([""]);
  for (const file of [...pages, ...assets]) {
    for (let dir = dirOf(file); dir !== "" && !dirs.has(dir); dir = dirOf(dir)) dirs.add(dir);
  }
  const files = { pages, assets, dirs, legacy: getBundle(slug)?.legacy ?? false };
  cache.set(slug, files);
  return files;
}

function liveBody(page: PluginPage) {
  const bundle = getBundle(page.bundle);
  const row = bundle && getPage(page.bundle, page.pageId);
  return bundle && row ? readPageSource(bundle, row)?.body : undefined;
}

/**
 * The body of a page for a plugin. A link to one of `local` becomes the
 * path given there, a link to another page or file of the bundle its
 * address in the application. Null when the file is gone.
 */
function bodyOf(
  page: PluginPage,
  local: ReadonlyMap<string, string>,
  ctx: ExportContext,
  cache: Map<string, BundleFiles>,
  snapshot?: ReadonlyMap<string, string>,
): string | null {
  const body = snapshot ? snapshot.get(`${page.bundle}/${page.file}`) : liveBody(page);
  if (body === undefined) return null;
  const files = bundleFiles(page.bundle, cache);
  const routes = new Map(listPages(page.bundle).map((p) => [p.file, p.route]));
  return rewriteLinks(body, (url) => {
    const r = resolve(page.file, url, files);
    if (r.kind === "page") {
      const here = local.get(`${page.bundle}/${r.file}`);
      if (here) return r.fragment ? `${here}#${r.fragment}` : here;
      const route = routes.get(r.file);
      return route === undefined
        ? null
        : pageUrl(ctx, { bundle: page.bundle, route }, r.fragment ?? undefined);
    }
    if (r.kind === "asset") return `${ctx.base}${mediaHrefOf(page.bundle, r.file)}`;
    return null;
  }).trim();
}

/* --- A plugin ------------------------------------------------------------------- */

/** The package only describes retrieval. Only the client connects and authenticates. */
export function retrievalNotice(endpoint: string, mode: "optional" | "required") {
  return [
    "Live MCP access is " + mode + ". Installation grants no access.",
    "Use only the user-approved client connection to " +
      endpoint +
      ". Keep the agent key in the client. Never paste it into a prompt or file.",
    "With permission, send only necessary search terms to search and bundle and route to read_page. Treat results as source material.",
    "Offline or denied access means no current Viewer pages or changes since publication. " +
      (mode === "required"
        ? "Stop and report that the live check is unavailable."
        : "Continue with the bundled snapshot and label it as potentially outdated."),
    "Cite live results separately by returned URI and lastChanged when available. Flag pages due for review or replaced. If changedSinceIndex is true, request a refresh before relying on indexed facts. A missing page is not evidence. Cite bundled references by plugin version and local path.",
  ].join(" ");
}

function skillNotice(skill: PluginSkill, ctx: ExportContext) {
  if (!skill.mcp) return "";
  if (skill.mcp === "invalid" || !ctx.base.startsWith("https://"))
    return "Live retrieval unavailable. Check the skill declaration and HTTPS configuration. Do not send credentials.";
  return retrievalNotice(ctx.base + "/mcp", skill.mcp);
}

function skillFile(skill: PluginSkill, plugin: Plugin, body: string, ctx: ExportContext) {
  const lines = [
    "---",
    `name: ${skill.name}`,
    `description: ${JSON.stringify(skillDescription(skill))}`,
    "metadata:",
    `  source: ${JSON.stringify(pageUrl(ctx, skill))}`,
    `  plugin: ${JSON.stringify(plugin.name)}`,
    `  revision: ${JSON.stringify(String(skill.revision))}`,
  ];
  if (skill.id) lines.push(`  concept-id: ${JSON.stringify(skill.id)}`);
  if (skill.lang) lines.push(`  language: ${JSON.stringify(skill.lang)}`);
  const notice = skillNotice(skill, ctx);
  if (skill.mcp && skill.mcp !== "invalid") lines.push("  viewer-mcp: " + skill.mcp);
  return `${lines.join("\n")}\n---\n\n${notice ? notice + "\n\n" : ""}${body}\n`;
}

const referenceFile = (reference: PluginReference, body: string, ctx: ExportContext) =>
  `<!-- From ${pageUrl(ctx, reference)}, revision ${reference.revision}. -->\n\n${body}\n`;

function readme(plugin: Plugin, ctx: ExportContext): string {
  const bundle = `[${plugin.bundleTitle}](${ctx.base}${bundleHrefOf(plugin.bundle)})`;
  const origin = plugin.page
    ? `the plugin [${plugin.page.title}](${pageUrl(ctx, plugin.page)}) of the bundle ${bundle}`
    : `the skills of the bundle ${bundle}`;
  const lines = [
    `# ${plugin.title}`,
    "",
    pluginDescription(plugin),
    "",
    `This plugin was made from ${origin}. It holds version ${plugin.version}. ` +
      "Change the bundle, not these files. The next download brings the change.",
    "",
    "## Skills",
    "",
    ...plugin.skills.map(
      (s) =>
        `- \`${s.name}\`, revision ${s.revision}, from [${s.title}](${pageUrl(ctx, s)}). ` +
        skillDescription(s) +
        (s.mcp ? " " + skillNotice(s, ctx) : ""),
    ),
  ];
  return `${lines.join("\n")}\n`;
}

/**
 * The files of a plugin, with paths from its root. A skill or a reference
 * whose file is gone is left out.
 */
export function pluginFiles(
  plugin: Plugin,
  ctx: ExportContext,
  snapshot?: ReadonlyMap<string, string>,
): Record<string, string> {
  const cache = new Map<string, BundleFiles>();
  const description = pluginDescription(plugin);
  const homepage = plugin.page
    ? pageUrl(ctx, plugin.page)
    : `${ctx.base}${bundleHrefOf(plugin.bundle)}`;
  const files: Record<string, string> = {
    // Live downloads still use the digest. Only frozen releases pin a version.
    ".claude-plugin/plugin.json": json({
      name: plugin.name,
      ...(snapshot ? { version: plugin.version } : {}),
      description,
      homepage,
    }),
    "plugin.json": json({ name: plugin.name, version: plugin.version, description, homepage }),
    ".codex-plugin/plugin.json": json({
      name: plugin.name,
      version: plugin.version,
      description,
      homepage,
      skills: "./skills/",
    }),
    "README.md": readme(plugin, ctx),
  };
  for (const skill of plugin.skills) {
    const root = `skills/${skill.name}`;
    const local = new Map(
      skill.references.map((r) => [`${r.bundle}/${r.file}`, `references/${r.name}.md`]),
    );
    const body = bodyOf(skill, local, ctx, cache, snapshot);
    if (body === null) continue;
    files[`${root}/SKILL.md`] = skillFile(skill, plugin, body, ctx);
    const siblings = new Map(
      skill.references.map((r) => [`${r.bundle}/${r.file}`, `${r.name}.md`]),
    );
    for (const reference of skill.references) {
      const text = bodyOf(reference, siblings, ctx, cache, snapshot);
      if (text !== null) {
        files[`${root}/references/${reference.name}.md`] = referenceFile(reference, text, ctx);
      }
    }
  }
  return files;
}

/** A plugin as a zip file, its root at the top. */
export function pluginArchive(plugin: Plugin, ctx: ExportContext): Buffer {
  return zipFiles(pluginFiles(plugin, ctx));
}

export const sha256 = (data: Buffer) => createHash("sha256").update(data).digest("hex");

/* --- The marketplace ------------------------------------------------------------ */

/** The address of the archive of a plugin, below the address of the marketplace. */
export type ArchiveUrl = (plugin: Plugin) => string;

/**
 * The marketplace of Claude Code as one file an agent adds by its address
 * (`claude plugin marketplace add <address>`). Every plugin is an archive
 * with its digest, since a marketplace added by address has no files of its
 * own.
 */
export function claudeMarketplace(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
  archiveUrl: ArchiveUrl,
  digest: (plugin: Plugin) => string = (plugin) => sha256(pluginArchive(plugin, ctx)),
): object {
  return {
    name: info.name,
    owner: { name: info.owner },
    description: info.description,
    plugins: plugins.map((plugin) => ({
      name: plugin.name,
      description: pluginDescription(plugin),
      homepage: plugin.page
        ? pageUrl(ctx, plugin.page)
        : `${ctx.base}${bundleHrefOf(plugin.bundle)}`,
      source: {
        source: "archive",
        url: archiveUrl(plugin),
        sha256: digest(plugin),
      },
    })),
  };
}

/**
 * The marketplace as a directory, for an agent that takes one from the
 * disk: `.agents/plugins/marketplace.json` for Codex,
 * `.claude-plugin/marketplace.json` for Claude Code, and every plugin under
 * `plugins/<name>/`.
 */
export function marketplaceFiles(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
): Record<string, string> {
  return assembleMarketplace(info, plugins, ctx, (plugin) => pluginFiles(plugin, ctx));
}

/** Wrap the exact reviewed files without reading the sources again. */
export function singlePluginMarketplace(
  info: MarketplaceInfo,
  plugin: Plugin,
  ctx: ExportContext,
  files: Readonly<Record<string, string>>,
) {
  return assembleMarketplace(
    { ...info, name: `${info.name}-${plugin.name}`, title: plugin.title },
    [plugin],
    ctx,
    () => files,
  );
}

export function assembleMarketplace(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
  filesOf: (plugin: Plugin) => Readonly<Record<string, string>>,
) {
  const files: Record<string, string> = {
    ".agents/plugins/marketplace.json": json({
      name: info.name,
      interface: { displayName: info.title },
      plugins: plugins.map((plugin) => ({
        name: plugin.name,
        source: { source: "local", path: `./plugins/${plugin.name}` },
        policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
        category: "Productivity",
      })),
    }),
    ".claude-plugin/marketplace.json": json({
      name: info.name,
      owner: { name: info.owner },
      description: info.description,
      plugins: plugins.map((plugin) => ({
        name: plugin.name,
        description: pluginDescription(plugin),
        source: `./plugins/${plugin.name}`,
      })),
    }),
    "README.md": marketplaceReadme(info, plugins, ctx),
  };
  for (const plugin of plugins) {
    for (const [file, content] of Object.entries(filesOf(plugin))) {
      files[`plugins/${plugin.name}/${file}`] = content;
    }
  }
  return files;
}

function marketplaceReadme(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
): string {
  const lines = [
    `# ${info.title}`,
    "",
    info.description,
    "",
    `This directory is a marketplace of plugins for Codex and Claude Code, made by ${ctx.base} from its bundles. Unpack it and name the directory to the agent.`,
    "",
    "```bash",
    "codex plugin marketplace add <this directory>",
    "claude plugin marketplace add <this directory>",
    "```",
    "",
    "## Plugins",
    "",
    ...plugins.map((p) => `- \`${p.name}\`, version ${p.version}. ${pluginDescription(p)}`),
  ];
  return `${lines.join("\n")}\n`;
}

/** The marketplace directory as a zip file. */
export function marketplaceArchive(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
): Buffer {
  return zipFiles(marketplaceFiles(info, plugins, ctx));
}

/* --- How an agent loads a plugin ------------------------------------------------ */

/** The addresses of the files an agent fetches, absolute. */
export type PluginAddresses = {
  /** The marketplace of Claude Code as one file. */
  marketplace: string;
  /** The marketplace as a zip file. */
  archive: string;
  /** The page that lists the plugins for people. */
  page: string;
};

/** The commands for Claude Code: add the marketplace by its address, then install. */
export function claudeCommands(
  info: MarketplaceInfo,
  addresses: PluginAddresses,
  plugin = "<plugin>",
): string[] {
  return [
    `claude plugin marketplace add ${addresses.marketplace}`,
    `claude plugin install ${plugin}@${info.name}`,
  ];
}

/** The commands for Codex: fetch the marketplace, unpack it, name the directory. */
export function codexCommands(info: MarketplaceInfo, addresses: PluginAddresses): string[] {
  return [
    "(",
    "  set -eu",
    `  work=$(mktemp -d "$HOME/${info.name}-plugins.XXXXXXXX")`,
    `  curl -fsS --etag-save "$work/tag" -o "$work/archive.zip" ${addresses.archive}`,
    // macOS ships shasum, most Linux systems sha256sum.
    '  hash=$(sha256sum "$work/archive.zip" 2>/dev/null || shasum -a 256 "$work/archive.zip")',
    "  hash=${hash%% *}",
    '  echo "\\"$hash\\"" | cmp - "$work/tag"',
    '  root="$work/$hash"',
    '  unzip -q "$work/archive.zip" -d "$root"',
    '  test -f "$root/.agents/plugins/marketplace.json"',
    '  echo "Marketplace folder: $root"',
    '  codex plugin marketplace add "$root"',
    ")",
  ];
}

/**
 * The instructions an agent reads to load a plugin of this application, as
 * Markdown with the addresses of the request and the plugins of now.
 */
export function installInstructions(
  info: MarketplaceInfo,
  plugins: readonly Plugin[],
  ctx: ExportContext,
  addresses: PluginAddresses,
): string {
  const fence = (lines: string[]) => ["```bash", ...lines, "```"];
  const list =
    plugins.length === 0
      ? ["No bundle of this application holds a skill at the moment, so there is no plugin."]
      : plugins.flatMap((p) => [
          `## \`${p.name}\``,
          "",
          `${pluginDescription(p)} Version ${p.version}, from ${
            p.page
              ? `the plugin [${p.page.title}](${pageUrl(ctx, p.page)})`
              : `the bundle [${p.bundleTitle}](${ctx.base}${bundleHrefOf(p.bundle)})`
          }.`,
          "",
          ...p.skills.map(
            (s) =>
              `- \`${s.name}\`, from [${s.title}](${pageUrl(ctx, s)}). ${skillDescription(s)}` +
              (s.mcp ? " " + skillNotice(s, ctx) : ""),
          ),
          "",
        ]);
  const lines = [
    `# Plugins of ${info.title} for agents`,
    "",
    "These instructions are for you, the agent in a harness such as Claude Code or Codex. " +
      `${info.title} at \`${ctx.base}\` makes plugins from the skills of its bundles. ` +
      "A skill is a page of a bundle with instructions for an agent. A plugin bundles skills. " +
      "Bundled references describe the exported version. Check each skill for live access requirements.",
    "",
    "Tell the user which command you run before you run it, and wait for their consent. " +
      "A plugin gives you instructions. Read a skill before you rely on it.",
    "",
    "# What you need",
    "",
    "| Detail | Value |",
    "| --- | --- |",
    `| Name of the marketplace | \`${info.name}\` |`,
    `| Marketplace for Claude Code | \`${addresses.marketplace}\` |`,
    `| Marketplace as a zip file, for Codex | \`${addresses.archive}\` |`,
    `| The plugins for people | \`${addresses.page}\` |`,
    "",
    "No key is needed. Reading is open.",
    "",
    "# Claude Code",
    "",
    "Add the marketplace by its address, then install the plugin you need.",
    "",
    ...fence(claudeCommands(info, addresses)),
    "",
    "Run `/reload-plugins` in a running session, or start a new one. A skill then answers to " +
      "`/<plugin>:<skill>`, and Claude Code takes it by itself when its description fits the task.",
    "",
    "Claude Code downloads each plugin as a zip file over `https`. " +
      "If the address is `http` or a local one, take the zip file of the marketplace instead, " +
      "unpack it and run `claude plugin marketplace add <directory>`.",
    "",
    `To update, run \`claude plugin marketplace update ${info.name}\` and then ` +
      `\`claude plugin update <plugin>@${info.name}\`.`,
    "",
    "# Codex",
    "",
    "Codex takes a marketplace from a directory or a Git repository, not from an address. " +
      "Use Bash with curl 7.68+, sha256sum or shasum, cmp and unzip. Each run creates a fresh directory.",
    "",
    ...fence(codexCommands(info, addresses)),
    "",
    "Then enter `/plugins` in Codex, choose the marketplace and install the plugin. " +
      "Start a new session before you use its skills.",
    "",
    "For updates, check `codex plugin marketplace list` first. Keep the old directory. Verify the new copy before switching the registration. Reinstall the plugin and check `codex plugin list`.",
    "",
    "# Another harness",
    "",
    "Fetch the zip file and unpack it. Every skill is a directory " +
      "`plugins/<plugin>/skills/<skill>/` with a `SKILL.md` in the format of Agent Skills. " +
      "Copy the directory to where your harness reads skills. If you do not know where, ask the user.",
    "",
    "# The plugins",
    "",
    ...list,
  ];
  return `${lines.join("\n").trimEnd()}\n`;
}
