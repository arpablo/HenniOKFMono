import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import {
  type SkillCatalog,
  SkillsExtension,
  memorySkillFiles,
} from "@modelcontextprotocol/server/ext/skills";
import * as z from "zod/v4";
import {
  FINDING_CODES,
  SEVERITIES,
  conformance,
  countBySeverity,
  isFindingCode,
} from "@okfmono/okf/findings";
import { bodyEmbeds, embedText, resolvedBody } from "@okfmono/okf/embeds";
import { bundleView } from "@okfmono/okf-index/view";
import {
  bundleFindings,
  edgesFrom,
  edgesTo,
  getBundle,
  extensionOn,
  getPage,
  listBundles,
  outline,
  pageByFile,
  pageByRoute,
  readPageSource,
} from "@okfmono/okf-index/read";
import { conceptCopies, conceptPlaces, pageRelations } from "@okfmono/okf-index/profile";
import {
  type HazardRow,
  bundleHazards,
  hazardConcepts,
  pageHazards,
} from "@okfmono/okf-index/hazards";
import { bundleMaps, mapTree } from "@okfmono/okf-index/maps";
import { type Hit, pageFacts, replacementOf, search } from "@okfmono/okf-index/search";
import { pagesWithTag, tagCloud } from "@okfmono/okf-index/tags";
import { type McpCaller, type McpComments, registerCommentTools } from "./comments";
import { OKF_SKILLS } from "./skills";

/**
 * An MCP server over the index of OKF bundles: tools that list, search and
 * read, a resource per page, and the skills of `skills.ts`. It never changes
 * a bundle; where the application hands it its comments, the tools of
 * `comments.ts` read and write them as the account of the request. The
 * server is built afresh for each request (`createOkfMcpHandler()`), so it
 * holds no state between requests; the catalog of skills is built once.
 */

export type OkfMcpOptions = {
  /** The name and version the server reports. */
  name: string;
  version: string;
  /** Further instructions for the client, after those of the package. */
  instructions?: string;
  /** Further skill files, by path (`<skill>/SKILL.md`, `<skill>/<file>`); they join `OKF_SKILLS`. */
  skills?: Record<string, string>;
  /** The bundles an agent may see; all of the index when absent. */
  bundles?: () => ReadonlySet<string> | null;
  /** The clock for staleness; `new Date()` by default. */
  now?: () => Date;
  /**
   * Changes the text of a finding before `list_findings` answers it: an
   * application takes the paths of its server out. The text as it is when absent.
   */
  findingText?: (text: string) => string;
  /** The comments of the application, for the account of a request; no comment tools when absent. */
  comments?: McpComments;
};

/** The most hits `search` and `pages_with_tag` return. */
export const MCP_LIMIT = 50;
/** The most findings `list_findings` returns; `total` says how many there are. */
export const FINDINGS_LIMIT = 500;
/** The scheme of the resource of a page: `okf://page/<bundle>/<route, encoded>`. */
export const PAGE_URI_PREFIX = "okf://page/";

const INSTRUCTIONS = `This server reads knowledge bundles in the Open Knowledge Format (OKF). \
Start with list_bundles or search, read with read_page, and cite bundle and route. \
Report the trust tier and the lifecycle in the words the tools give; a deprecated page is outdated. \
Where read_page lists hazards, name them before any step of the page. \
Where read_page lists embeds, the page takes in the text of other pages; resolved: true gives it with those texts set in, and a text set in belongs to the page it comes from. \
The skill okf-reading says more. \
Where the comment tools are listed, people's comments on the pages can be read and answered; they never change a page.`;

export function pageUri(bundle: string, route: string): string {
  return `${PAGE_URI_PREFIX}${encodeURIComponent(bundle)}/${encodeURIComponent(route)}`;
}

const catalogs = new Map<string, Promise<SkillCatalog>>();

/** The catalog of skills for a set of files, built once per set. */
export function skillCatalog(extra: Record<string, string> = {}): Promise<SkillCatalog> {
  const files = { ...OKF_SKILLS, ...extra };
  const key = JSON.stringify(files);
  let catalog = catalogs.get(key);
  if (!catalog) {
    catalog = SkillsExtension.load(memorySkillFiles(files), {});
    catalogs.set(key, catalog);
    catalog.catch(() => catalogs.delete(key));
  }
  return catalog;
}

function result(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>,
  };
}

function failure(text: string) {
  return { content: [{ type: "text" as const, text }], isError: true };
}

export const NO_INDEX = "The index is not available yet; try again shortly.";

/**
 * Builds the server: tools, the resource of a page, and the skills; the
 * comment tools too where the application keeps comments and the account
 * of the request (`caller`) writes them.
 */
export async function createOkfMcpServer(
  options: OkfMcpOptions,
  caller: McpCaller | null = null,
): Promise<McpServer> {
  const server = new McpServer(
    { name: options.name, version: options.version },
    { instructions: [INSTRUCTIONS, options.instructions].filter(Boolean).join("\n\n") },
  );
  const now = () => options.now?.() ?? new Date();
  const allowed = () => options.bundles?.() ?? null;
  const visible = (slug: string) => {
    const some = allowed();
    return some === null || some.has(slug);
  };
  const bundleOf = (slug: string) => (visible(slug) ? getBundle(slug) : null);
  const readOnly = { readOnlyHint: true, openWorldHint: false } as const;

  server.registerTool(
    "list_bundles",
    {
      title: "List bundles",
      description:
        "The bundles of this server: slug, title, description, OKF version, number of pages, conformance.",
      inputSchema: z.object({}),
      annotations: readOnly,
    },
    async () => {
      const bundles = listBundles().filter((b) => visible(b.slug));
      return result({
        bundles: bundles.map((b) => ({
          bundle: b.slug,
          title: b.title,
          description: b.description,
          okfVersion: b.okfVersion,
          pages: b.concepts + b.otherPages,
          conformant: b.conformanceErrors === 0,
          license: b.licenseRaw,
          profile: b.scpVersion
            ? { name: "OKF Structured Concept Profile", version: b.scpVersion, lang: b.scpLang }
            : null,
        })),
      });
    },
  );

  const hitOf = (h: Hit) => {
    const page = getPage(h.bundle, h.pageId);
    return {
      bundle: h.bundle,
      bundleTitle: h.bundleTitle,
      route: page?.route ?? null,
      title: h.title,
      type: h.type,
      location: h.location,
      excerpt: h.excerpt.map((s) => s.text).join(""),
      tier: h.markers.tier,
      deprecated: h.markers.deprecated,
      draft: h.markers.draft,
      dueForReview: h.markers.stale === "stale",
      replacementFor: h.replacementFor,
      uri: page ? pageUri(h.bundle, page.route) : null,
    };
  };

  server.registerTool(
    "search",
    {
      title: "Search",
      description:
        "Full-text search over title, description, tags and text of the pages. Words are matched by prefix; quote a phrase.",
      inputSchema: z.object({
        query: z.string().min(2).max(200).describe("The words to find."),
        bundle: z.string().optional().describe("Only this bundle, by its slug."),
        type: z.string().optional().describe("Only concepts of this type."),
        current: z
          .boolean()
          .optional()
          .describe("Leave out deprecated pages; a replacement stands in their place."),
        limit: z.number().int().min(1).max(MCP_LIMIT).optional(),
      }),
      annotations: readOnly,
    },
    async ({ query, bundle, type, current, limit }) => {
      if (bundle && !bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      const allowed = options.bundles?.() ?? null;
      const found = search(
        query,
        {
          bundle: bundle ?? null,
          bundles: allowed,
          type: type ?? null,
          current: current ?? false,
        },
        limit ?? 20,
        0,
        now(),
      );
      if (!found) return failure(NO_INDEX);
      return result({ total: found.total, hits: found.hits.map(hitOf) });
    },
  );

  const pageArgs = z.object({
    bundle: z.string().describe("The slug of the bundle."),
    route: z.string().describe("The route of the page, as search or bundle_outline give it."),
  });

  const linksOf = (bundle: string, pageId: string) => {
    const page = (id: string) => {
      const p = getPage(bundle, id);
      return p ? { route: p.route, title: p.title } : null;
    };
    return {
      linksTo: edgesFrom(bundle, pageId).flatMap((e) => {
        const p = page(e.to);
        return p ? [{ ...p, kind: e.kind }] : [];
      }),
      linkedFrom: edgesTo(bundle, pageId).flatMap((e) => {
        const p = page(e.from);
        return p ? [{ ...p, kind: e.kind }] : [];
      }),
    };
  };

  // The concept of a page under the OKF Structured Concept Profile, as far as
  // the agent may see the bundles of its copies and relations.
  const conceptOf = (bundle: string, pageId: string) => {
    const page = getPage(bundle, pageId);
    if (!page?.scp) return null;
    const place = (p: { bundle: string; route: string; title: string }) => ({
      bundle: p.bundle,
      route: p.route,
      title: p.title,
    });
    const copies = conceptCopies(bundle, pageId);
    return {
      id: page.scp.id,
      revision: page.scp.revision,
      lang: page.scp.lang,
      relations: pageRelations(bundle, pageId).flatMap(
        (
          r,
        ): Array<{
          name: string;
          id?: string;
          bundle?: string;
          route?: string;
          title?: string;
        }> =>
          r.target.kind === "id"
            ? [{ name: r.name, id: r.target.id }]
            : visible(r.target.bundle)
              ? [{ name: r.name, ...place(r.target) }]
              : [],
      ),
      copies: copies.copies
        .filter((p) => visible(p.bundle))
        .map((p) => ({ ...place(p), revision: p.revision })),
      translations: copies.translations
        .filter((p) => visible(p.bundle))
        .map((p) => ({ ...place(p), lang: p.lang, revision: p.revision })),
      newerRevision:
        copies.newer && visible(copies.newer.bundle)
          ? { ...place(copies.newer), lang: copies.newer.lang, revision: copies.newer.revision }
          : null,
    };
  };

  // A hazard as an agent needs it before the first step: how grave, what, and where it stands.
  const hazardOf = (h: HazardRow) => ({
    level: h.level,
    title: h.title,
    description: h.description,
    bundle: h.bundle,
    route: h.route,
    uri: pageUri(h.bundle, h.route),
  });

  server.registerTool(
    "read_page",
    {
      title: "Read a page",
      description:
        "The whole file of a page (front matter and body) with its facts: kind, type, status, trust tier, due for review, replacement, tags, its links in and out, under hazards the safety messages that belong to it, the gravest first, and under embeds the pages whose text it takes in. With resolved: true also its body with those texts set in, each between two comments that name the file it comes from.",
      inputSchema: pageArgs.extend({
        resolved: z
          .boolean()
          .optional()
          .describe(
            "Whether to give the body with its embeds set in as well, under resolved. The text of the file stays as written.",
          ),
      }),
      annotations: readOnly,
    },
    async ({ bundle, route, resolved }) => {
      const b = bundleOf(bundle);
      if (!b) return failure(`There is no bundle "${bundle}".`);
      const page = pageByRoute(bundle, route);
      if (!page) return failure(`There is no page "${route}" in "${bundle}".`);
      const source = readPageSource(b, page);
      const facts = pageFacts(page, b.usesTrust, now());
      // The embeds of the page, while the extension is on: what it takes in, and from where.
      const embeds = () => {
        if (!source) return {};
        const view = bundleView(b);
        const read = (file: string) => {
          const p = view.byFile.get(file);
          const s = p ? readPageSource(b, p) : null;
          return p && s
            ? { body: s.body, title: p.title, concept: p.kind === "concept" }
            : null;
        };
        const found = bodyEmbeds(
          source.body,
          page.file,
          view.files,
          (file) => view.byFile.get(file)?.kind === "concept",
          source.bodyLine,
        ).embeds.flatMap((e) => {
          const target = view.byFile.get(e.file)!;
          const from = read(e.file);
          // A section that is not there, or the page itself: the link stays.
          if (!from || e.file === page.file) return [];
          if (embedText(from.body, from.title, e.fragment) === null) return [];
          return [
            {
              route: target.route,
              title: target.title,
              section: e.fragment,
              line: e.line,
              uri: pageUri(bundle, target.route),
            },
          ];
        });
        return {
          embeds: found,
          ...(resolved ? { resolved: resolvedBody(page.file, read, view.files) } : {}),
        };
      };
      const replacement = facts?.status === "deprecated" ? replacementOf(page) : null;
      const data = {
        bundle,
        route: page.route,
        uri: pageUri(bundle, page.route),
        kind: page.kind,
        title: page.title,
        type: page.type,
        description: page.description,
        tags: page.tags,
        lastChanged: page.lastChanged,
        status: facts?.status ?? null,
        tier: facts && b.usesTrust ? facts.tier : null,
        dueForReview: facts?.stale === "yes",
        replacement: replacement
          ? { route: replacement.route, title: replacement.title }
          : null,
        ...linksOf(bundle, page.pageId),
        concept: conceptOf(bundle, page.pageId),
        hazards: pageHazards(bundle, page.pageId)
          .filter((h) => visible(h.bundle))
          .map(hazardOf),
        ...(extensionOn("embeds") ? embeds() : {}),
        text: source?.raw ?? null,
      };
      return result(data);
    },
  );

  server.registerTool(
    "page_links",
    {
      title: "Links of a page",
      description:
        "The pages a page links to and the pages that link to it, with the kind of each link.",
      inputSchema: pageArgs,
      annotations: readOnly,
    },
    async ({ bundle, route }) => {
      if (!bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      const page = pageByRoute(bundle, route);
      if (!page) return failure(`There is no page "${route}" in "${bundle}".`);
      return result({ bundle, route: page.route, ...linksOf(bundle, page.pageId) });
    },
  );

  server.registerTool(
    "bundle_outline",
    {
      title: "Outline of a bundle",
      description:
        "The folders and pages of a bundle in reading order, with their depth and route.",
      inputSchema: z.object({ bundle: z.string().describe("The slug of the bundle.") }),
      annotations: readOnly,
    },
    async ({ bundle }) => {
      if (!bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      const nodes = outline(bundle).map((n) => ({
        title: n.title,
        depth: n.depth,
        route: n.pageId ? (getPage(bundle, n.pageId)?.route ?? null) : null,
      }));
      return result({ bundle, nodes });
    },
  );

  // The tools of an extension exist only while it was on when the index was built.
  if (extensionOn("scp"))
    server.registerTool(
      "find_concept",
      {
        title: "Find a concept by its id",
        description:
          "Every page that carries a concept id of the OKF Structured Concept Profile (a URN), in every bundle: copies and translations, the highest revision first.",
        inputSchema: z.object({
          id: z.string().min(5).max(500).describe("The concept id, a URN such as urn:uuid:…"),
        }),
        annotations: readOnly,
      },
      async ({ id }) => {
        const places = conceptPlaces(id).filter((p) => visible(p.bundle));
        if (places.length === 0) return failure(`No page carries the concept id "${id}".`);
        return result({
          id,
          places: places.map((p) => ({
            bundle: p.bundle,
            route: p.route,
            title: p.title,
            revision: p.revision,
            lang: p.lang,
            type: p.type,
            uri: pageUri(p.bundle, p.route),
          })),
        });
      },
    );

  if (extensionOn("maps"))
    server.registerTool(
      "bundle_maps",
      {
        title: "Maps of a bundle",
        description:
          "The maps of a bundle: concepts of the type OKF-Map that give its content another order than the folders, such as a reading path, each with its entries nested and in order.",
        inputSchema: z.object({ bundle: z.string().describe("The slug of the bundle.") }),
        annotations: readOnly,
      },
      async ({ bundle }) => {
        if (!bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
        type Entry = { title: string; route: string | null; entries: Entry[] };
        const entries = (nodes: ReturnType<typeof mapTree>): Entry[] =>
          nodes.map((n) => ({
            title: n.title,
            route: n.pageId ? (getPage(bundle, n.pageId)?.route ?? null) : null,
            entries: entries(n.children),
          }));
        return result({
          bundle,
          maps: bundleMaps(bundle).map((m) => ({
            title: m.title,
            route: m.route,
            entries: entries(mapTree(bundle, m.pageId)),
          })),
        });
      },
    );

  if (extensionOn("hazards"))
    server.registerTool(
      "bundle_hazards",
      {
        title: "Hazards of a bundle",
        description:
          "The safety messages of a bundle: its concepts of the type OKF-Hazard, the gravest level first (danger, warning, caution, notice), each with the pages it belongs to.",
        inputSchema: z.object({ bundle: z.string().describe("The slug of the bundle.") }),
        annotations: readOnly,
      },
      async ({ bundle }) => {
        if (!bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
        return result({
          bundle,
          hazards: bundleHazards(bundle).map((h) => ({
            ...hazardOf(h),
            appliesTo: hazardConcepts(h.bundle, h.pageId)
              .filter((c) => visible(c.bundle))
              .map((c) => ({ bundle: c.bundle, route: c.route, title: c.title })),
          })),
        });
      },
    );

  server.registerTool(
    "list_tags",
    {
      title: "List tags",
      description:
        "The tags of the pages, with the number of pages that carry each, of every bundle or of one.",
      inputSchema: z.object({
        bundle: z.string().optional().describe("Only this bundle, by its slug."),
      }),
      annotations: readOnly,
    },
    async ({ bundle }) => {
      if (bundle && !bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      const allowed = options.bundles?.() ?? undefined;
      const tags = tagCloud(bundle ? { bundle } : { bundles: allowed ?? undefined });
      if (!tags) return failure(NO_INDEX);
      return result({ tags });
    },
  );

  server.registerTool(
    "pages_with_tag",
    {
      title: "Pages with a tag",
      description: "The pages that carry a tag, by title, of every bundle or of one.",
      inputSchema: z.object({
        tag: z.string().min(1).max(100),
        bundle: z.string().optional().describe("Only this bundle, by its slug."),
      }),
      annotations: readOnly,
    },
    async ({ tag, bundle }) => {
      if (bundle && !bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      const allowed = options.bundles?.() ?? undefined;
      const pages = pagesWithTag(
        tag,
        bundle ? { bundle } : { bundles: allowed ?? undefined },
        "en",
        now(),
      );
      if (!pages) return failure(NO_INDEX);
      return result({
        tag,
        pages: pages.slice(0, MCP_LIMIT).map((p) => {
          const page = getPage(p.bundle, p.pageId);
          return {
            bundle: p.bundle,
            route: page?.route ?? null,
            title: p.title,
            type: p.type,
            description: p.description,
            tier: p.markers.tier,
            deprecated: p.markers.deprecated,
          };
        }),
      });
    },
  );

  server.registerTool(
    "list_findings",
    {
      title: "Findings of a bundle",
      description:
        "What a bundle does not follow of OKF or of the OKF Structured Concept Profile, and what the server cannot show as it is meant: per finding the code, severity, rule, file, route of the page, line and text. With the counts per severity and whether the bundle conforms with OKF. Narrow it with severity, code or route.",
      inputSchema: z.object({
        bundle: z.string().describe("The slug of the bundle."),
        severity: z.enum(SEVERITIES).optional().describe("Only findings of this severity."),
        code: z.string().optional().describe("Only findings with this code."),
        route: z.string().optional().describe("Only the findings on the page of this route."),
      }),
      annotations: readOnly,
    },
    async ({ bundle, severity, code, route }) => {
      if (!bundleOf(bundle)) return failure(`There is no bundle "${bundle}".`);
      if (code !== undefined && !isFindingCode(code)) {
        return failure(`There is no finding code "${code}".`);
      }
      const page = route === undefined ? null : pageByRoute(bundle, route);
      if (route !== undefined && !page) {
        return failure(`There is no page "${route}" in "${bundle}".`);
      }
      const all = bundleFindings(bundle, now());
      const chosen = all.filter(
        (f) =>
          (severity === undefined || f.severity === severity) &&
          (code === undefined || f.code === code) &&
          (page === null || f.file === page.file),
      );
      const text = options.findingText ?? ((t: string) => t);
      return result({
        bundle,
        conformant: conformance(all).conformant,
        counts: countBySeverity(all),
        total: chosen.length,
        findings: chosen.slice(0, FINDINGS_LIMIT).map((f) => ({
          code: f.code,
          severity: f.severity,
          rule: FINDING_CODES[f.code].rule,
          file: f.file,
          route: f.file === null ? null : (pageByFile(bundle, f.file)?.route ?? null),
          line: f.line,
          text: text(f.text),
        })),
      });
    },
  );

  server.registerResource(
    "page",
    new ResourceTemplate(`${PAGE_URI_PREFIX}{bundle}/{route}`, { list: undefined }),
    {
      title: "A page of a bundle",
      description: "The Markdown file of a page.",
      mimeType: "text/markdown",
    },
    async (uri, variables) => {
      const one = (v: string | string[] | undefined) =>
        decodeURIComponent((Array.isArray(v) ? v[0] : v) ?? "");
      const slug = one(variables.bundle);
      const b = bundleOf(slug);
      const page = b ? pageByRoute(slug, one(variables.route)) : null;
      const source = b && page ? readPageSource(b, page) : null;
      if (!source) throw new Error(`There is no page at ${uri.href}.`);
      return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: source.raw }] };
    },
  );

  const comments = caller && options.comments ? options.comments(caller) : null;
  if (comments)
    registerCommentTools(server, comments, { result, failure, visible, allowed, pageUri });

  (await skillCatalog(options.skills)).attach(server);
  return server;
}
