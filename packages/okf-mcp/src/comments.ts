import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getBundle, pageByRoute, readPageSource } from "@okfmono/okf-index/read";
import { noSection, pageSections, sectionNamed } from "./sections.ts";

/**
 * The comment tools of the server. The package keeps no comments: the
 * application hands it a store (`OkfMcpOptions.comments`) that acts as the
 * account behind the API key, with the rights of its role. The tools only
 * shape what the store gives and keep to the bundles an agent may see.
 */

/** The account behind a request, as the application recognized it. */
export type McpCaller = {
  /** The account's identifier and user name, as the application names them. */
  id: string;
  username: string;
  /** How the request was recognized; only an API key is accepted. */
  via: "session" | "apiKey";
  /** Whether the account may use MCP (the role agent). */
  mayUseMcp: boolean;
  /** What the application needs to act as the account; the package does not read it. */
  account?: unknown;
};

/** The state of a comment, or both. */
export const MCP_COMMENT_STATES = ["open", "archived", "all"] as const;

/** A comment as the store gives it. */
export type McpComment = {
  id: number;
  bundle: string;
  route: string;
  pageTitle: string;
  /** The place on the page: an element's anchor, empty for the whole page. */
  element: string;
  kind: string;
  excerpt: string;
  text: string;
  /** The display name of the author. */
  name: string;
  state: "open" | "archived";
  created: string;
  changed: string;
  history: { at: string; name: string; text: string }[];
};

/** What a write of the store answers: the comment, or why it was refused. */
export type McpCommentResult = { comment: McpComment } | { error: string };

/** The comments as the application keeps them, acting as one account. */
export type McpCommentStore = {
  /**
   * One page of the comments the account may see, the latest change first,
   * and how many match in all: the store filters, counts and pages, so that
   * a page costs no more with many comments.
   */
  list: (filter: {
    page: { bundle: string; route: string } | null;
    state: (typeof MCP_COMMENT_STATES)[number];
    /** Only these bundles, by slug; null for every bundle. */
    bundles: readonly string[] | null;
    limit: number;
    offset: number;
  }) => Promise<{ total: number; comments: McpComment[] }>;
  /** A comment the account may see, or null. */
  get: (id: number) => Promise<McpComment | null>;
  /** A new comment on a section of the page, or on the whole page. */
  create: (input: {
    bundle: string;
    route: string;
    pageTitle: string;
    /** The heading of the section: its anchor and its words; null for the whole page. */
    section: { element: string; excerpt: string } | null;
    text: string;
  }) => Promise<McpCommentResult>;
  /** A reply to a comment. */
  reply: (id: number, text: string) => Promise<McpCommentResult>;
};

/** The store for the account of a request; null where the account does not comment. */
export type McpComments = (caller: McpCaller) => McpCommentStore | null;

/** The most comments `list_comments` returns at once. */
export const MCP_COMMENT_LIMIT = 50;
/** The longest text of a comment or a reply, as the store takes it. */
export const MCP_COMMENT_TEXT = 4000;

type Helpers = {
  result: (data: unknown) => {
    content: { type: "text"; text: string }[];
    structuredContent: Record<string, unknown>;
  };
  failure: (text: string) => { content: { type: "text"; text: string }[]; isError: boolean };
  visible: (bundle: string) => boolean;
  /** The bundles an agent may see; null for every one. */
  allowed: () => ReadonlySet<string> | null;
  pageUri: (bundle: string, route: string) => string;
  /**
   * The address of a page for people, or null where the server knows none;
   * with `anchor` it opens the page at that element.
   */
  pageUrl: (bundle: string, route: string, anchor?: string | null) => string | null;
};

/** Registers the comment tools for one account. */
export function registerCommentTools(
  server: McpServer,
  store: McpCommentStore,
  { result, failure, visible, allowed, pageUri, pageUrl }: Helpers,
): void {
  const shape = (c: McpComment) => {
    const page = visible(c.bundle) ? pageByRoute(c.bundle, c.route) : null;
    return {
      id: c.id,
      bundle: c.bundle,
      route: c.route,
      pageTitle: c.pageTitle,
      url: page ? pageUrl(c.bundle, c.route, c.element || null) : null,
      uri: page ? pageUri(c.bundle, c.route) : null,
      place: {
        kind: c.kind,
        element: c.element || null,
        excerpt: c.excerpt || null,
      },
      state: c.state,
      author: c.name,
      text: c.text,
      created: c.created,
      changed: c.changed,
      replies: c.history.map((h) => ({ at: h.at, author: h.name, text: h.text })),
    };
  };
  const seen = async (id: number) => {
    const c = await store.get(id);
    return c && visible(c.bundle) ? c : null;
  };
  const answer = (r: McpCommentResult) =>
    "error" in r ? failure(r.error) : result({ comment: shape(r.comment) });
  const id = z.number().int().min(1).describe("The number of the comment.");
  const text = z.string().min(1).max(MCP_COMMENT_TEXT);

  server.registerTool(
    "list_comments",
    {
      title: "List comments",
      description:
        "The comments on the pages that this account may see, the latest change first: page, place, state, author, text and replies. The url opens the page at the place. A place of the kind heading is a section, and its element is the id read_page takes as section. By default only the open ones.",
      inputSchema: z.object({
        bundle: z.string().optional().describe("Only this bundle, by its slug."),
        route: z.string().optional().describe("Only this page; needs bundle."),
        state: z
          .enum(MCP_COMMENT_STATES)
          .optional()
          .describe("open (default), archived or all."),
        limit: z.number().int().min(1).max(MCP_COMMENT_LIMIT).optional(),
        offset: z.number().int().min(0).optional().describe("How many to skip, for paging."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ bundle, route, state, limit, offset }) => {
      if (route !== undefined && !bundle) return failure("A route needs its bundle.");
      if (bundle && !visible(bundle)) return failure(`There is no bundle "${bundle}".`);
      const some = allowed();
      const from = offset ?? 0;
      const found = await store.list({
        page: bundle && route !== undefined ? { bundle, route } : null,
        state: state ?? "open",
        bundles: bundle ? [bundle] : some ? [...some] : null,
        limit: limit ?? 20,
        offset: from,
      });
      return result({ total: found.total, offset: from, comments: found.comments.map(shape) });
    },
  );

  server.registerTool(
    "get_comment",
    {
      title: "Read a comment",
      description: "One comment by its number, with its place, state and replies.",
      inputSchema: z.object({ id }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const c = await seen(id);
      return c ? result({ comment: shape(c) }) : failure(`There is no comment ${id}.`);
    },
  );

  server.registerTool(
    "comment_on_page",
    {
      title: "Comment on a page",
      description:
        "Writes a new comment on a page, as this account: with section on that section, at its heading, without it on the whole page. Name the section when the comment concerns one, so that people find it at its place. It does not change the page; people read it in the comment mode and the list of comments.",
      inputSchema: z.object({
        bundle: z.string().describe("The slug of the bundle."),
        route: z
          .string()
          .describe("The route of the page, as search or bundle_overview give it."),
        section: z
          .string()
          .min(1)
          .max(200)
          .optional()
          .describe(
            "The section the comment is about: the id or the words of its heading, as read_page names them under sections.",
          ),
        text,
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ bundle, route, section, text }) => {
      if (!visible(bundle)) return failure(`There is no bundle "${bundle}".`);
      const page = pageByRoute(bundle, route);
      if (!page) return failure(`There is no page "${route}" in "${bundle}".`);
      let place: { element: string; excerpt: string } | null = null;
      if (section !== undefined) {
        const b = getBundle(bundle);
        const source = b ? readPageSource(b, page) : null;
        if (!source) return failure(`The file of "${route}" is not available now.`);
        const parts = pageSections(source.body, page.title);
        const chosen = sectionNamed(parts, section);
        // Never the whole page instead: the agent would not notice.
        if (!chosen) return failure(noSection(section, route, parts));
        place = { element: chosen.id, excerpt: chosen.shown };
      }
      return answer(
        await store.create({
          bundle,
          route: page.route,
          pageTitle: page.title,
          section: place,
          text,
        }),
      );
    },
  );

  server.registerTool(
    "reply_to_comment",
    {
      title: "Reply to a comment",
      description:
        "Adds a reply to a comment, as this account. Archiving and reopening stay with an admin.",
      inputSchema: z.object({ id, text }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ id, text }) => {
      if (!(await seen(id))) return failure(`There is no comment ${id}.`);
      return answer(await store.reply(id, text));
    },
  );
}
