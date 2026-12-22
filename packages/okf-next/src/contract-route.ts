import type { ExtensionSet } from "@okfmono/okf/extensions";
import { agentInstructions } from "@okfmono/okf-mcp/agents";
import { mcpPublic } from "./mcp-public";
import {
  type LlmsTxtSection,
  type RouteDefinition,
  SECURITY_DESCRIPTION,
  baseAddress,
  renderLlmsTxt,
  toOpenApi,
} from "./contract";

/**
 * The routes of the descriptions for agents for the App Router: `/llms.txt`,
 * `/agents.md` and `/openapi.json`. Open to everyone; they name no data,
 * no key and no value of the environment, and every address in them is the
 * base address of the request.
 *
 * - `app/llms.txt/route.ts`: `export const { GET } = contract.llmsTxt`
 * - `app/agents.md/route.ts`: `export const { GET } = contract.agentsMd`
 * - `app/openapi.json/route.ts`: `export const { GET } = contract.openApi`
 */

export type ContractOptions = {
  /** The name of the application, as people see it. */
  name: string;
  version: string;
  /** One sentence: what the application is. */
  summary: string;
  /** The explaining text of `/llms.txt`, with the base address. */
  intro: (base: string) => string;
  /** The pages worth naming in `/llms.txt`, with the base address. */
  pages: (base: string) => LlmsTxtSection["links"];
  /** The name of the MCP server in the configuration of an agent. */
  serverName: string;
  /** The path of the instructions for installing the application, when it offers them. */
  installPath?: string;
  /** The path of the instructions for connecting an agent step by step, when it offers them. */
  connectPath?: string;
  /** The path of the instructions for loading plugins, when the application offers plugins. */
  pluginsPath?: string;
  /** The extensions that are on (`@okfmono/okf/extensions`); all of them by default. */
  extensions?: ExtensionSet;
  /** Every route of the application. */
  routes: readonly RouteDefinition[];
};

const text = (body: string, type: string) =>
  new Response(body, {
    headers: { "content-type": `${type}; charset=utf-8`, "cache-control": "no-cache" },
  });

/** The orientation after llmstxt.org. */
export function llmsTxt(options: ContractOptions, base: string): string {
  return renderLlmsTxt({
    title: options.name,
    summary: options.summary,
    intro: options.intro(base),
    sections: [
      {
        heading: "Interfaces",
        links: [
          {
            label: "Instructions for agents",
            href: `${base}/agents.md`,
            note: "read first: how an agent connects as MCP client and reads the bundles",
          },
          {
            label: "MCP server",
            href: `${base}/mcp`,
            note: `POST, Streamable HTTP without a session, MCP 2026-07-28 and the revisions of 2025; ${
              mcpPublic()
                ? "reading works without a key, as a guest; the comment tools need the API key of an account with the role agent as bearer token"
                : "every request requires the API key of an account with the role agent as bearer token"
            }; no tool changes a bundle`,
          },
          {
            label: "OpenAPI document",
            href: `${base}/openapi.json`,
            note: "every route with its inputs",
          },
          {
            label: "Search",
            href: `${base}/api/search?q=`,
            note: "GET, open, the full-text search as JSON",
          },
        ],
      },
      { heading: "Pages", links: options.pages(base) },
    ],
  });
}

export function contractRoutes(options: ContractOptions) {
  return {
    llmsTxt: {
      GET: (request: Request) => text(llmsTxt(options, baseAddress(request)), "text/markdown"),
    },
    agentsMd: {
      GET: (request: Request) =>
        text(
          agentInstructions({
            name: options.name,
            base: baseAddress(request),
            serverName: options.serverName,
            install: options.installPath
              ? `${baseAddress(request)}${options.installPath}`
              : null,
            connect: options.connectPath
              ? `${baseAddress(request)}${options.connectPath}`
              : null,
            plugins: options.pluginsPath
              ? `${baseAddress(request)}${options.pluginsPath}`
              : null,
            keyless: mcpPublic(),
            extensions: options.extensions,
          }),
          "text/markdown",
        ),
    },
    openApi: {
      GET: (request: Request) =>
        Response.json(
          toOpenApi({
            title: options.name,
            version: options.version,
            description:
              `${options.summary} Reading is open; choosing a style variant and the pages of ` +
              `accounts need a session, the MCP server ${
                mcpPublic() ? "takes" : "needs"
              } the API key of an agent. The bodies of ` +
              "the answers are described in words.",
            serverUrl: baseAddress(request),
            securityDescription: SECURITY_DESCRIPTION,
            routes: options.routes,
          }),
          { headers: { "cache-control": "no-cache" } },
        ),
    },
  };
}
