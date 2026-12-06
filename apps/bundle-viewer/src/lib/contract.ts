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

/**
 * The descriptions of the bundle viewer for agents: every route with its
 * inputs, and the texts of `/llms.txt` and `/agents.md`. A test compares the
 * list with the route files under `src/app/`.
 */

export const ROUTES: readonly RouteDefinition[] = [
  {
    method: "get",
    path: "/api/search",
    operationId: "search",
    summary: "Full-text search",
    description:
      "Searches title, description, tags and text of every page of the bundle, with the facets of trust and lifecycle. Open.",
    secured: false,
    parameters: searchParameters(),
    responses: {
      "200": {
        description:
          "hits (with title, address, markers and an excerpt), total and facets; with suggest=1 suggestions instead.",
      },
      "400": { description: "The query has more than 200 characters." },
      "503": ANSWERS.noIndex,
    },
  },
  {
    method: "get",
    path: "/api/graph",
    operationId: "graph",
    summary: "The graph of the bundle or of a page",
    description: "Pages as nodes and their links as edges. Open.",
    secured: false,
    parameters: graphParameters(),
    responses: {
      "200": { description: "nodes, edges, types." },
      "400": { description: "A parameter is malformed." },
      "503": ANSWERS.noIndex,
    },
  },
  {
    method: "get",
    path: "/media/{path}",
    operationId: "media",
    summary: "A file of the bundle",
    description:
      "A file the index lists as media, with its type, nosniff and a strict policy. Open.",
    secured: false,
    parameters: [pathParameter("path", "The path of the file in the bundle.")],
    responses: { "200": { description: "The file." }, "404": ANSWERS.notFound },
  },
  ...sharedRoutes(StyleInput),
];

export const contract = contractRoutes({
  name: "OKF bundle viewer",
  version: "0.1.0",
  summary:
    "A viewer for one bundle in the Open Knowledge Format (OKF, https://okf.md): Markdown pages with YAML front matter, shown as HTML with provenance, trust tiers and lifecycle.",
  intro: (base) => `The viewer shows exactly one bundle and never changes it. A page stands
under \`${base}/read/<route>\`, a file of the bundle under
\`${base}/media/<path>\`; \`<route>\` is the path of the page in the bundle
without \`.md\`.

Reading is public: pages, files and the search need no account. The MCP
server requires the API key of an account with the role agent as bearer
token, even for reading; this file, \`/agents.md\` and \`/openapi.json\`
are open and contain no data.`,
  pages: (base) => [
    { label: "Start page", href: `${base}/`, note: "the root index of the bundle" },
    { label: "Search page", href: `${base}/search`, note: "the same search as HTML" },
    { label: "About the bundle", href: `${base}/about`, note: "title, conformance, findings" },
  ],
  serverName: "okf-bundle-viewer",
  routes: ROUTES,
});
