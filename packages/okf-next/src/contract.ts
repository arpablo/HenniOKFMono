import { MAX_LENGTH, STALE_VALUES, STATUS_VALUES } from "@okfmono/okf-index/search";
import { TRUST_TIERS } from "@okfmono/okf/trust";
import { COMMENT_LIMITS, ELEMENT, KINDS, STATES } from "@okfmono/okf-comments/model";
import { z } from "zod";

/**
 * The descriptions of an application for agents: the orientation `/llms.txt`
 * after llmstxt.org and an OpenAPI document made from a list of routes. Both
 * arise at the request from what is listed here, so no second copy exists
 * that could drift. They name no data, no key and no value of the
 * environment. Pure, without Next.js.
 */

/* --- The own address ---------------------------------------------------------- */

/**
 * The base address of a request: the same instance can be reached under
 * several names, and every address an answer names should lead back to
 * where the caller is. A forwarded host or protocol counts only if it can be
 * one.
 */
export function baseAddress(request: Request): string {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? url.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  if (!/^[A-Za-z0-9.:[\]-]{1,255}$/.test(host) || !/^https?$/.test(protocol)) {
    return url.origin;
  }
  return `${protocol}://${host}`;
}

/* --- llms.txt ------------------------------------------------------------------- */

export type LlmsTxtLink = {
  label: string;
  href: string;
  /** The half sentence after the colon. */
  note?: string;
};

export type LlmsTxtSection = { heading: string; links: readonly LlmsTxtLink[] };

/**
 * A file after the convention of llmstxt.org: a heading, a block quote as
 * summary, explaining text, then sections of links. An orientation, not a
 * copy of the content.
 */
export function renderLlmsTxt(input: {
  title: string;
  summary: string;
  intro?: string;
  sections: readonly LlmsTxtSection[];
}): string {
  const lines: string[] = [`# ${input.title}`, "", `> ${input.summary}`];
  if (input.intro) lines.push("", input.intro.trim());
  for (const section of input.sections) {
    if (section.links.length === 0) continue;
    lines.push("", `## ${section.heading}`, "");
    for (const link of section.links) {
      lines.push(`- [${link.label}](${link.href})${link.note ? `: ${link.note}` : ""}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/* --- OpenAPI ----------------------------------------------------------------------- */

export type RouteParameter = {
  name: string;
  in: "path" | "query";
  required?: boolean;
  description?: string;
  schema: z.ZodType;
};

export type RouteResponse = { description: string; contentType?: string; schema?: z.ZodType };

export type RouteDefinition = {
  method: "get" | "post" | "put" | "patch" | "delete";
  /** The path in OpenAPI notation, `{name}` in place of `[name]`. */
  path: string;
  operationId: string;
  summary: string;
  description?: string;
  parameters?: readonly RouteParameter[];
  requestBody?: {
    description?: string;
    contentType?: string;
    schema?: z.ZodType;
    required?: boolean;
  };
  responses: Record<string, RouteResponse>;
  /** True by default; false where a route answers without a session or a key. */
  secured?: boolean;
};

/** JSON Schema of what a caller sends; the output side of a transform cannot be shown. */
function schemaOf(schema: z.ZodType): Record<string, unknown> {
  const made = z.toJSONSchema(schema, { io: "input" }) as Record<string, unknown>;
  delete made.$schema;
  return made;
}

/**
 * An OpenAPI 3.1 document from a list of routes. It describes in full what a
 * route takes; the bodies of the answers stand in words, because the
 * applications keep no schema of their output.
 */
export function toOpenApi(input: {
  title: string;
  version: string;
  description: string;
  serverUrl: string;
  /** What the bearer token is, so that a client knows what to send. */
  securityDescription: string;
  routes: readonly RouteDefinition[];
}): Record<string, unknown> {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const route of input.routes) {
    const operation: Record<string, unknown> = {
      operationId: route.operationId,
      summary: route.summary,
      ...(route.description ? { description: route.description } : {}),
      responses: Object.fromEntries(
        Object.entries(route.responses).map(([status, answer]) => [
          status,
          {
            description: answer.description,
            ...(answer.schema || answer.contentType
              ? {
                  content: {
                    [answer.contentType ?? "application/json"]: answer.schema
                      ? { schema: schemaOf(answer.schema) }
                      : {},
                  },
                }
              : {}),
          },
        ]),
      ),
    };
    if (route.parameters?.length) {
      operation.parameters = route.parameters.map((p) => ({
        name: p.name,
        in: p.in,
        required: p.in === "path" ? true : (p.required ?? false),
        ...(p.description ? { description: p.description } : {}),
        schema: schemaOf(p.schema),
      }));
    }
    if (route.requestBody) {
      const type = route.requestBody.contentType ?? "application/json";
      operation.requestBody = {
        ...(route.requestBody.description
          ? { description: route.requestBody.description }
          : {}),
        required: route.requestBody.required ?? true,
        content: {
          [type]: route.requestBody.schema
            ? { schema: schemaOf(route.requestBody.schema) }
            : {},
        },
      };
    }
    // An empty list lifts the global requirement for this operation.
    if (route.secured === false) operation.security = [];
    paths[route.path] = { ...(paths[route.path] ?? {}), [route.method]: operation };
  }
  return {
    openapi: "3.1.0",
    info: { title: input.title, version: input.version, description: input.description },
    servers: [{ url: input.serverUrl }],
    components: {
      securitySchemes: {
        bearer: { type: "http", scheme: "bearer", description: input.securityDescription },
      },
    },
    security: [{ bearer: [] }],
    paths,
  };
}

/* --- The routes every application shares ------------------------------------------- */

/** How a client signs in, as the OpenAPI document says it. */
export const SECURITY_DESCRIPTION =
  "The API key of an account with the role agent (okfa_…), for /mcp only (without it /mcp " +
  "reads as a guest where OKF_MCP_PUBLIC=true); the instance token " +
  "OKF_SYNC_TOKEN, for /sync only. The other routes that are not open take the session " +
  "cookie of a signed-in account, which the pages set.";

const query = (name: string, schema: z.ZodType, description?: string): RouteParameter => ({
  name,
  in: "query",
  schema,
  ...(description ? { description } : {}),
});

export const pathParameter = (name: string, description: string): RouteParameter => ({
  name,
  in: "path",
  description,
  schema: z.string(),
});

/** Answers that recur. */
export const ANSWERS = {
  noIndex: { description: "The index is missing; it arises when the bundles are read." },
  unauthorized: { description: "Not signed in." },
  forbidden: { description: "The role is not enough." },
  notFound: { description: "There is no such thing." },
  invalid: { description: "The input does not fit; the message says why." },
} as const;

/** The parameters of `GET /api/search` that every application reads with `readFilter()`. */
export function searchParameters(extra: readonly RouteParameter[] = []): RouteParameter[] {
  return [
    query(
      "q",
      z.string().max(MAX_LENGTH),
      "Search terms; every term matches as the start of a word. Pages with all of them come first.",
    ),
    ...extra,
    query("type", z.string().max(200), "Only pages of this type."),
    query("status", z.enum(STATUS_VALUES), "Only pages with this effective status."),
    query("tier", z.enum(TRUST_TIERS), "Only pages with this trust tier now."),
    query("stale", z.enum(STALE_VALUES), "Only pages due for review now, or not."),
    query(
      "current",
      z.literal("1"),
      "1 leaves out deprecated pages and unknown statuses and puts the replacement in.",
    ),
    query(
      "suggest",
      z.literal("1"),
      "1 gives at most eight titles for a search field instead of the results.",
    ),
  ];
}

/** The parameters of `GET /api/graph` that `readGraphRequest()` reads. */
export function graphParameters(extra: readonly RouteParameter[] = []): RouteParameter[] {
  return [
    ...extra,
    query("index", z.enum(["show", "hide"]), "hide leaves out the index.md files."),
    query("log", z.enum(["show", "hide"]), "hide leaves out log.md."),
    query(
      "files",
      z.enum(["show", "hide"]),
      "Older: index and log together, where they are not given.",
    ),
    query("orphans", z.enum(["show", "hide"]), "hide leaves out pages without links."),
    query(
      "page",
      z.string().regex(/^[0-9a-f]{32}$/),
      "The id of a page: its local graph instead of the graph of the bundle.",
    ),
    query("depth", z.enum(["1", "2"]), "Steps of the local graph, 1 by default."),
  ];
}

/** The body of `PUT /api/style`. */
const StyleChoice = z.object({
  id: z.string().describe("The identifier of a shipped or custom variant."),
});

/** The body of `POST /api/comments`. */
const CommentNew = z
  .object({
    bundle: z.string().max(COMMENT_LIMITS.bundle).describe("The slug of the bundle."),
    route: z.string().max(COMMENT_LIMITS.route).describe("The route of the page."),
    element: z
      .string()
      .max(COMMENT_LIMITS.element)
      .regex(ELEMENT)
      .optional()
      .describe("The element ID of the place; empty or missing for the page as a whole."),
    kind: z.enum(KINDS).optional().describe("The kind of the place."),
    excerpt: z
      .string()
      .optional()
      .describe(
        `The text of the place; at most ${COMMENT_LIMITS.excerpt} characters are kept.`,
      ),
    text: z.string().min(1).max(COMMENT_LIMITS.text).describe("The comment, plain text."),
  })
  .strict();

/** The body of `PATCH /api/comments/{id}`: a reply, a state, or both. */
const CommentPatch = z
  .object({
    text: z.string().max(COMMENT_LIMITS.text).optional().describe("A reply, plain text."),
    state: z.enum(STATES).optional().describe("Archive or reopen; only the admin."),
  })
  .strict();

/**
 * The routes `@okfmono/okf-next` brings to every application: the
 * descriptions for agents, MCP, the accounts, the comments and the style
 * variants. The application adds its own.
 */
export function sharedRoutes(styleInput: z.ZodType): RouteDefinition[] {
  const R = ANSWERS;
  return [
    {
      method: "get",
      path: "/llms.txt",
      operationId: "llmsTxt",
      summary: "Orientation for language models",
      description: "After llmstxt.org: what the application is and where its interfaces are.",
      secured: false,
      responses: { "200": { description: "Markdown.", contentType: "text/markdown" } },
    },
    {
      method: "get",
      path: "/agents.md",
      operationId: "agentsMd",
      summary: "Instructions for agents",
      description: "How an agent connects to the MCP server and reads the bundles.",
      secured: false,
      responses: { "200": { description: "Markdown.", contentType: "text/markdown" } },
    },
    {
      method: "get",
      path: "/openapi.json",
      operationId: "openApi",
      summary: "This document",
      secured: false,
      responses: { "200": { description: "OpenAPI 3.1." } },
    },
    {
      method: "post",
      path: "/sync",
      operationId: "sync",
      summary: "Read the sources anew",
      description:
        "Reads every source again and builds the index anew, as Read now on the status page; it changes no bundle. For a script with the instance token OKF_SYNC_TOKEN as bearer token, or for a signed-in admin from the own address. A token in the address is refused.",
      responses: {
        "200": { description: "readAt, durationMs and built." },
        "400": { description: "A token stands in the address." },
        "401": { description: "Neither the instance token nor a session." },
        "403": { description: "Another address, or an account without the permission." },
        "500": { description: "Reading failed; the status page names the reason." },
      },
    },
    ...(["get", "post", "delete"] as const).map((method): RouteDefinition => ({
      method,
      path: "/mcp",
      operationId: `mcp${method === "get" ? "Get" : method === "post" ? "" : "Delete"}`,
      summary:
        method === "post"
          ? "The MCP server"
          : `The MCP server, ${method.toUpperCase()} (not served)`,
      description:
        method === "post"
          ? "Streamable HTTP without a session: MCP 2026-07-28 with skills and the revisions of 2025. Every tool reads."
          : "The server keeps no session and answers 405.",
      ...(method === "post"
        ? {
            requestBody: {
              description: "A JSON-RPC message.",
              contentType: "application/json",
            },
          }
        : {}),
      responses:
        method === "post"
          ? {
              "200": { description: "The JSON-RPC answer." },
              "401": {
                description: "A wrong API key, or none while OKF_MCP_PUBLIC is not true.",
              },
              "403": { description: "The key belongs to an account without the role agent." },
              "413": { description: "The message is larger than 16 MB." },
              "503": R.noIndex,
            }
          : { "405": { description: "Only POST." } },
    })),
    ...(["get", "post"] as const).map((method): RouteDefinition => ({
      method,
      path: "/api/auth/{all}",
      operationId: `auth${method === "get" ? "Get" : "Post"}`,
      summary: "The routes of the accounts library",
      description:
        "Signing in and out, the session, the password and passkeys, as the pages of the application use them.",
      secured: false,
      parameters: [pathParameter("all", "The route of the library.")],
      responses: { "200": { description: "The answer of the library." } },
    })),
    {
      method: "get",
      path: "/style.js",
      operationId: "styleScript",
      summary: "The script of the style variant",
      description: "Sets the style variant that applies on the page before it is painted.",
      parameters: [
        {
          name: "style",
          in: "query",
          description:
            "The variant of the place the page shows, such as a folder; it comes before the visitor's own choice.",
          schema: z.string().optional(),
        },
      ],
      secured: false,
      responses: { "200": { description: "JavaScript.", contentType: "text/javascript" } },
    },
    {
      method: "get",
      path: "/api/comments",
      operationId: "commentsGet",
      summary: "The comments of a page",
      description:
        "Every comment, the latest change first: for every signed-in account with a session, and for guests when the admin allows it.",
      parameters: [
        {
          name: "bundle",
          in: "query",
          schema: z.string().max(COMMENT_LIMITS.bundle),
          description: "The slug of the bundle; with route, only the comments of that page.",
        },
        {
          name: "route",
          in: "query",
          schema: z.string().max(COMMENT_LIMITS.route),
          description: "The route of the page.",
        },
        {
          name: "state",
          in: "query",
          schema: z.string().max(40),
          description: "Only these states (open, archived), several or separated by commas.",
        },
      ],
      responses: {
        "200": {
          description:
            "canWrite, canAnswerAll, canArchive, account and comments, each with its place, state and replies.",
        },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
      },
    },
    {
      method: "post",
      path: "/api/comments",
      operationId: "commentsPost",
      summary: "Comment on a place of a page",
      description: "With a session and the permission to comment; the author is the account.",
      requestBody: { schema: CommentNew },
      responses: {
        "201": { description: "The comment." },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
        "404": { description: "There is no such page." },
        "413": { description: "The body is larger than 32 KiB." },
      },
    },
    {
      method: "patch",
      path: "/api/comments/{id}",
      operationId: "commentPatch",
      summary: "Reply to a comment, or archive and reopen it",
      description:
        "With a session. A user reaches only his own comments; archiving and reopening is for the admin.",
      parameters: [pathParameter("id", "The number of the comment.")],
      requestBody: { schema: CommentPatch },
      responses: {
        "200": { description: "The comment with its replies." },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
        "404": R.notFound,
        "409": { description: "The comment is in this state already." },
        "413": { description: "The body is larger than 32 KiB." },
      },
    },
    {
      method: "get",
      path: "/api/style",
      operationId: "styleGet",
      summary: "The style variant that applies",
      secured: false,
      responses: {
        "200": {
          description:
            "id, base and origin (chosen, environment, default) of the variant for everyone.",
        },
      },
    },
    {
      method: "put",
      path: "/api/style",
      operationId: "stylePut",
      summary: "Choose the style variant for everyone",
      description: "For the admin, with a session.",
      requestBody: { schema: StyleChoice },
      responses: {
        "200": { description: "id; the answer removes the cookie of the own choice." },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
        "404": R.notFound,
        "413": { description: "The body is larger than 1 KiB." },
      },
    },
    {
      method: "put",
      path: "/api/style/personal",
      operationId: "personalStylePut",
      summary: "Choose a style variant for oneself",
      description:
        "Sets a cookie with the variant. For every signed-in account with a session, and for guests when the admin allows it.",
      secured: false,
      requestBody: { schema: StyleChoice },
      responses: {
        "200": { description: "id; the answer sets the cookie." },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
        "404": R.notFound,
        "413": { description: "The body is larger than 1 KiB." },
      },
    },
    {
      method: "delete",
      path: "/api/style/personal",
      operationId: "personalStyleDelete",
      summary: "Go back to the style variant for everyone",
      description: "Removes the cookie of the own choice.",
      secured: false,
      responses: { "200": { description: "id null; the answer removes the cookie." } },
    },
    {
      method: "get",
      path: "/api/styles",
      operationId: "stylesGet",
      summary: "The custom style variants",
      secured: false,
      responses: { "200": { description: "styles: id, name, base and values of each." } },
    },
    {
      method: "put",
      path: "/api/styles/{id}",
      operationId: "customStylePut",
      summary: "Save a custom style variant",
      description: "For the admin, with a session; creates or replaces.",
      parameters: [pathParameter("id", "The identifier of the custom variant.")],
      requestBody: { schema: styleInput },
      responses: {
        "200": { description: "The saved variant." },
        "400": R.invalid,
        "401": R.unauthorized,
        "403": R.forbidden,
        "409": { description: "There are 50 custom variants already." },
        "413": { description: "The body is larger than 8 KiB." },
      },
    },
    {
      method: "delete",
      path: "/api/styles/{id}",
      operationId: "customStyleDelete",
      summary: "Delete a custom style variant",
      description: "For the admin, with a session. If it was chosen, its base applies.",
      parameters: [pathParameter("id", "The identifier of the custom variant.")],
      responses: {
        "200": { description: "deleted: the identifier." },
        "401": R.unauthorized,
        "403": R.forbidden,
        "404": R.notFound,
      },
    },
  ];
}
