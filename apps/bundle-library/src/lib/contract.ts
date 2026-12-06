import { contractRoutes } from "@okfmono/okf-next/contract-route";
import {
  ANSWERS,
  type RouteDefinition,
  graphParameters,
  pathParameter,
  searchParameters,
  sharedRoutes,
} from "@okfmono/okf-next/contract";
import { StyleInput } from "@okfmono/okf-styles/style";
import { z } from "zod";

/**
 * The descriptions of the bundle library for agents: every route with its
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
      "Searches title, description, tags and text of the pages of every bundle, one bundle or a folder, with the facets of trust and lifecycle. Open.",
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
          "hits (with bundle, title, address, markers and an excerpt), total and facets; with suggest=1 suggestions instead.",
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
    path: "/folder-image/{id}",
    operationId: "folderImage",
    summary: "The cover image of a folder",
    description: "JPEG, PNG or WebP of at most 10 MB, unchanged. Open.",
    secured: false,
    parameters: [pathParameter("id", "The identifier of the folder.")],
    responses: { "200": { description: "The image." }, "404": ANSWERS.notFound },
  },
  ...sharedRoutes(StyleInput),
];

export const contract = contractRoutes({
  name: "OKF bundle library",
  version: "0.1.0",
  summary:
    "A library of bundles in the Open Knowledge Format (OKF, https://okf.md), sorted into folders: Markdown pages with YAML front matter, shown as HTML with provenance, trust tiers and lifecycle.",
  intro: (base) => `The library shows several bundles and never changes one. A bundle stands
under \`${base}/bundles/<bundle>\`, a page under
\`${base}/bundles/<bundle>/read/<route>\`, a file of a bundle under
\`${base}/media/<bundle>/<path>\`; \`<bundle>\` is the slug of the bundle,
\`<route>\` the path of the page in the bundle without \`.md\`.

Reading is public: bundles, pages, files and the search need no account.
The MCP server requires the API key of an account with the role agent as
bearer token, even for reading; this file, \`/agents.md\` and
\`/openapi.json\` are open and contain no data.`,
  pages: (base) => [
    { label: "Start page", href: `${base}/`, note: "the folders and bundles" },
    { label: "Search page", href: `${base}/search`, note: "the same search as HTML" },
    { label: "About the library", href: `${base}/about`, note: "sources and findings" },
  ],
  serverName: "okf-bundle-library",
  routes: ROUTES,
});
