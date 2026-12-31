import { contractRoutes } from "@okfmono/okf-next/contract-route";
import {
  ANSWERS,
  type RouteDefinition,
  graphParameters,
  pathParameter,
  searchParameters,
  sharedRoutes,
} from "@okfmono/okf-next/contract";
import { mcpPublic } from "@okfmono/okf-next/mcp-public";
import { PLUGIN_FILES, PLUGINS_PATH } from "@okfmono/okf-next/paths";
import { StyleInput } from "@okfmono/okf-styles/style";
import type { ExtensionSet } from "@okfmono/okf/extensions";
import { z } from "zod";
import { CONNECT_PATH, SERVER_NAME } from "./connect-guide";
import { readExtensionsNow } from "./extensions";
import { INSTALL_PATH } from "./install-guide";
import { SHIPPED_LAYOUTS } from "./shipped-layouts";
import { VISIT_PATH } from "./visit-page";

/**
 * The descriptions of the OKF Viewer for agents: every route with its
 * inputs, and the texts of `/llms.txt` and `/agents.md`. A test compares the
 * list with the route files under `src/app/`.
 */

const BUNDLE = {
  name: "bundle",
  in: "query" as const,
  schema: z.string().max(121),
  description: "Only pages of this bundle, by its slug.",
};

export const ROUTES: readonly RouteDefinition[] = [
  {
    method: "get",
    path: "/api/search",
    operationId: "search",
    summary: "Full-text search",
    description:
      "Searches title, description, tags and text of the pages of every bundle, one bundle or a folder, with the facets of trust and lifecycle. A word on no page is replaced by the closest one. When few pages hold every word, pages with some of the words follow, and pages close in meaning where the semantic search is on. Open.",
    secured: false,
    parameters: searchParameters([
      BUNDLE,
      {
        name: "folder",
        in: "query",
        schema: z.string().max(100),
        description: "Only the bundles of this folder and its subfolders, by its identifier.",
      },
    ]),
    responses: {
      "200": {
        description:
          "hits (with bundle, title, address, markers and an excerpt), total, byWords (the hits the words found), mode (all-words, any-word or hybrid), corrected (from, to) and facets; with suggest=1 suggestions instead.",
      },
      "400": { description: "The query has more than 200 characters." },
      "404": { description: "The folder does not exist." },
      "503": ANSWERS.noIndex,
    },
  },
  {
    method: "get",
    path: "/api/graph",
    operationId: "graph",
    summary: "The graph of a bundle or of a page",
    description: "Pages as nodes and their links as edges. Open.",
    secured: false,
    parameters: graphParameters([{ ...BUNDLE, required: true, description: "The bundle." }]),
    responses: {
      "200": { description: "nodes, edges, types." },
      "400": { description: "A parameter is malformed." },
      "404": { description: "The bundle does not exist." },
      "503": ANSWERS.noIndex,
    },
  },
  {
    method: "post",
    path: VISIT_PATH,
    operationId: "countVisit",
    summary: "Count an opened page",
    description:
      "The start page and the welcome page report here from the browser that they were opened. The viewer keeps a number per day and nothing about the caller. Not for agents. Open.",
    secured: false,
    responses: {
      "204": { description: "Received." },
      "400": { description: "page is neither home nor welcome." },
      "403": { description: "The request comes from no page of the viewer." },
    },
  },
  {
    method: "get",
    path: "/media/{slug}/{path}",
    operationId: "media",
    summary: "A file of a bundle",
    description:
      "A file the index lists as media, with its type, nosniff and a strict policy. Open.",
    secured: false,
    parameters: [
      pathParameter("slug", "The slug of the bundle."),
      pathParameter("path", "The path of the file in the bundle."),
    ],
    responses: { "200": { description: "The file." }, "404": ANSWERS.notFound },
  },
  {
    method: "get",
    path: "/bundles/{slug}/ebook/{route}",
    operationId: "ebook",
    summary: "A map or an index as an e-book",
    description:
      "An EPUB file with every concept of a map of the bundle, or of an index page and every index below it, its images and hazards, made at the request. 404 while the admin has e-books or the reader switched off, for a map also while maps are off. The root index has the address without a route. Open.",
    secured: false,
    parameters: [
      pathParameter("slug", "The slug of the bundle."),
      pathParameter("route", "The route of the map or the index in the bundle."),
    ],
    responses: { "200": { description: "The EPUB file." }, "404": ANSWERS.notFound },
  },
  {
    method: "get",
    path: "/bundles/{slug}/print/{route}",
    operationId: "print",
    summary: "A map or an index laid out in pages",
    description:
      "A page with every concept of a map of the bundle, or of an index page and every index below it, which the browser lays out in pages to print or to save as a PDF. 404 while the admin has PDFs or the reader switched off, for a map also while maps are off. The root index has the address without a route. Open.",
    secured: false,
    parameters: [
      pathParameter("slug", "The slug of the bundle."),
      pathParameter("route", "The route of the map or the index in the bundle."),
      {
        name: "paper",
        in: "query",
        description: "The size of the paper, A4 by default.",
        schema: z.enum(["a4", "a5", "b5", "letter"]),
      },
      {
        name: "facing",
        in: "query",
        description: "1 for left and right pages with a wider margin at the binding.",
        schema: z.literal("1"),
      },
    ],
    responses: { "200": { description: "The page." }, "404": ANSWERS.notFound },
  },
  {
    method: "get",
    path: "/folder-image/{id}",
    operationId: "folderImage",
    summary: "The cover image of a folder",
    description: "JPEG, PNG or WebP of at most 10 MB, unchanged. Open.",
    secured: false,
    parameters: [pathParameter("id", "The identifier of the folder.")],
    responses: { "200": { description: "The image." }, "404": ANSWERS.notFound },
  },
  {
    method: "get",
    path: "/plugins/{file}",
    operationId: "plugins",
    summary: "The approved plugins made from the skills of the bundles",
    description:
      "The concepts of the types OKF-Skill and OKF-Plugin as plugins for Claude Code and Codex, each served as the release an admin approved. 404 before the first approval. marketplace.json is the marketplace of Claude Code, added by its address. marketplace.zip is the marketplace as a directory, for Codex. <plugin>.zip is one plugin. install.md says how an agent loads a plugin. Open.",
    secured: false,
    parameters: [
      pathParameter(
        "file",
        "marketplace.json, marketplace.zip, install.md, or the name of a plugin with .zip.",
      ),
    ],
    responses: {
      "200": { description: "The file: JSON, a zip file or Markdown." },
      "304": { description: "The zip file has the digest of If-None-Match." },
      "404": ANSWERS.notFound,
    },
  },
  {
    method: "get",
    path: "/plugins/{file}/{version}/{artifact}",
    operationId: "pluginRelease",
    summary: "An approved plugin version",
    description: "A blocked version answers 404. Withdrawal blocks all versions.",
    secured: false,
    parameters: [
      pathParameter("file", "Plugin id without the .zip suffix."),
      pathParameter("version", "Approved semantic version, or latest for plugin.zip."),
      pathParameter("artifact", "plugin.zip or marketplace.zip."),
    ],
    responses: {
      "200": { description: "The stored ZIP with its SHA-256 as ETag." },
      "307": { description: "The current pinned plugin ZIP." },
      "304": { description: "The digest matches If-None-Match." },
      "404": ANSWERS.notFound,
    },
  },
  ...(["json", "md"] as const).map((format): RouteDefinition => ({
    method: "get",
    path: "/plugins/{file}/install." + format,
    operationId: format === "json" ? "pluginDescriptor" : "pluginInstructions",
    summary:
      format === "json"
        ? "The approved plugin descriptor"
        : "Instructions for one approved plugin",
    description: "Uses the current approval and pinned ZIP addresses.",
    secured: false,
    parameters: [pathParameter("file", "Plugin id without the .zip suffix.")],
    responses: {
      "200": { description: format === "json" ? "Schema version 1." : "Markdown." },
      "404": ANSWERS.notFound,
    },
  })),
  {
    method: "get",
    path: CONNECT_PATH,
    operationId: "connectMd",
    summary: "Instructions for connecting an agent",
    description:
      "How a language model adds the MCP server of this viewer to its harness, takes the skills and checks both. Open.",
    secured: false,
    responses: { "200": { description: "Markdown.", contentType: "text/markdown" } },
  },
  {
    method: "get",
    path: INSTALL_PATH,
    operationId: "installMd",
    summary: "Instructions for installing a viewer",
    description:
      "How a language model checks the requirements, asks its user for the features and installs an OKF Viewer on the computer of the user. Open.",
    secured: false,
    responses: { "200": { description: "Markdown.", contentType: "text/markdown" } },
  },
  // The bases by name: the check of the store follows the registered layouts.
  ...sharedRoutes(StyleInput.extend({ base: z.enum(SHIPPED_LAYOUTS.map((s) => s.id)) })),
];

/** The descriptions with the extensions that are on: without `skills` they name no plugins. */
function contractWith(on: ExtensionSet) {
  const plugins = on.has("skills");
  return contractRoutes({
    name: "OKF Viewer",
    version: "0.1.0",
    summary:
      "A library of bundles in the Open Knowledge Format (OKF, https://okf.md), sorted into folders: Markdown pages with YAML front matter, shown as HTML with provenance, trust tiers and lifecycle.",
    intro: (base) => `The library shows several bundles and never changes one. A bundle stands
under \`${base}/bundles/<bundle>\`, a page under
\`${base}/bundles/<bundle>/read/<route>\`, a file of a bundle under
\`${base}/media/<bundle>/<path>\`; \`<bundle>\` is the slug of the bundle,
\`<route>\` the path of the page in the bundle without \`.md\`.

Reading is public: bundles, pages, files and the search need no account,
except for a bundle the admin shows only to signed-in accounts or to admins.
A bundle someone may not see is missing for them everywhere, MCP included.
${
  mcpPublic()
    ? `The MCP server serves reading without a key, as a guest. The comment
tools need the API key of an account with the role agent as bearer token.`
    : `The MCP server requires the API key of an account with the role agent as
bearer token, even for reading.`
} This file, \`/agents.md\`,
\`/connect.md\`, \`/install.md\` and \`/openapi.json\` are open and contain no data.`,
    pages: (base) => [
      {
        label: "Connect yourself",
        href: `${base}${CONNECT_PATH}`,
        note: "read this when your user wants you to use this viewer: add the MCP server, take the skills, check both",
      },
      {
        label: "Install the OKF Viewer",
        href: `${base}${INSTALL_PATH}`,
        note: "read this when your user wants a viewer on their own computer: requirements, questions about the features, commands and checks",
      },
      { label: "Features", href: `${base}/welcome`, note: "everything the viewer does" },
      { label: "Start page", href: `${base}/`, note: "the folders and bundles" },
      { label: "Search page", href: `${base}/search`, note: "the same search as HTML" },
      { label: "About the library", href: `${base}/about`, note: "sources and findings" },
      ...(plugins
        ? [
            {
              label: "Plugins",
              href: `${base}/plugins/install.md`,
              note: "how an agent loads the skills of the bundles as plugins for Claude Code and Codex",
            },
          ]
        : []),
    ],
    serverName: SERVER_NAME,
    connectPath: CONNECT_PATH,
    installPath: INSTALL_PATH,
    pluginsPath: plugins ? `${PLUGINS_PATH}/${PLUGIN_FILES.install}` : undefined,
    extensions: on,
    routes: plugins ? ROUTES : ROUTES.filter((r) => !r.path.startsWith("/plugins/")),
  });
}

/**
 * The routes of the descriptions, each made at the request with the
 * extensions the admin left on (`extensions.ts`).
 */
const now = () => contractWith(readExtensionsNow());
export const contract = {
  llmsTxt: { GET: (request: Request) => now().llmsTxt.GET(request) },
  agentsMd: { GET: (request: Request) => now().agentsMd.GET(request) },
  openApi: { GET: (request: Request) => now().openApi.GET(request) },
};
