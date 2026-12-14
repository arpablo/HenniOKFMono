/**
 * The shape of a comment on a page of a bundle: its states, the kinds of
 * places, the limits and the checks of the inputs. A comment hangs on a
 * place of the page (a paragraph, list item, table, heading or image, by
 * the element ID the renderer gives it), on a field of the panel "Concept"
 * of a page under the OKF Structured Concept Profile (its identity, its
 * translations, its copies, one of its relations), or on the page as a whole, and
 * carries the replies to it as its history. This file also runs in the
 * browser; the storage is in `comments.ts`.
 */

/** The states of a comment; the identifiers are the same in the database and the API. */
export const STATES = ["open", "archived"] as const;
export type CommentState = (typeof STATES)[number];

export function isState(value: unknown): value is CommentState {
  return STATES.includes(value as CommentState);
}

/** What is not done yet: it counts at the mark and is what the dialog shows by default. */
export const UNDONE: readonly CommentState[] = ["open"];

/**
 * The kinds of places. A list item counts as a paragraph; `concept` is a
 * field of the panel "Concept"; `page` is the page as a whole.
 */
export const KINDS = ["paragraph", "image", "table", "heading", "concept", "page"] as const;
export type CommentKind = (typeof KINDS)[number];

export function isKind(value: unknown): value is CommentKind {
  return KINDS.includes(value as CommentKind);
}

/** The longest text, name of an account, excerpt, element ID, slug and route, in characters. */
export const COMMENT_LIMITS = {
  text: 4000,
  name: 80,
  excerpt: 300,
  element: 200,
  bundle: 121,
  route: 1024,
} as const;

/** The element ID of a place: what the renderer generates, or empty for the page as a whole. */
export const ELEMENT = /^[A-Za-z0-9_-]*$/;

/** Why a request about a comment is refused; the labels of the dialog have a text for each. */
export type CommentReason =
  "notFound" | "pageGone" | "forbidden" | "already" | "schema" | "empty" | "tooLarge";

/** A refusal with the HTTP status a route answers with. */
export class CommentRejected extends Error {
  constructor(
    readonly status: number,
    readonly reason: CommentReason,
    message: string,
  ) {
    super(message);
    this.name = "CommentRejected";
  }
}

/** A reply in the history of a comment. */
export type HistoryEntry = {
  at: string;
  /** The name of the account when writing. */
  name: string;
  text: string;
};

export type Comment = {
  id: number;
  /** The slug of the bundle and the route of the page it was written on. */
  bundle: string;
  route: string;
  /** The title of the page when it was written. */
  pageTitle: string;
  /** The element ID of the place, or empty for the page as a whole. */
  element: string;
  kind: CommentKind;
  /** The text of the place when it was written; for an image its file name. */
  excerpt: string;
  text: string;
  /** The id of the account that wrote it. */
  account: string;
  /** The name of that account when writing. */
  name: string;
  state: CommentState;
  created: string;
  changed: string;
  history: HistoryEntry[];
};

/** What `GET /api/comments` answers: the comments and what the visitor may do with them. */
export type CommentList = {
  /** Whether the account may comment and reply to its own comments. */
  canWrite: boolean;
  /** Whether the account replies to every comment, not only its own. */
  canAnswerAll: boolean;
  /** Whether the account may archive and reopen. */
  canArchive: boolean;
  /** The id of the account, to know its own comments; null for a guest. */
  account: string | null;
  comments: Comment[];
};

/** A new comment, as checked: the title of the page and the author come from the server. */
export type CommentInput = {
  bundle: string;
  route: string;
  element: string;
  kind: CommentKind;
  excerpt: string;
  text: string;
};

/** A change by a person: a reply, or archiving and reopening by hand. */
export type CommentChange = { text: string; state?: CommentState };

const schema = (message: string) => new CommentRejected(400, "schema", message);

/** Line ends become \n; other control characters but tab go; the ends are trimmed. */
export function cleanText(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .trim();
}

function only(input: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw schema("The request is no object.");
  }
  const extra = Object.keys(input).find((k) => !keys.includes(k));
  if (extra !== undefined) throw schema(`There is no field "${extra.slice(0, 40)}".`);
  return input as Record<string, unknown>;
}

function text(
  record: Record<string, unknown>,
  key: string,
  max: number,
  fallback?: string,
): string {
  const value = record[key];
  if (value === undefined && fallback !== undefined) return fallback;
  if (typeof value !== "string") throw schema(`"${key}" must be a text.`);
  const clean = cleanText(value);
  if ([...clean].length > max) {
    throw new CommentRejected(
      400,
      key === "text" ? "tooLarge" : "schema",
      `"${key}" is too long.`,
    );
  }
  return clean;
}

/** Checks a new comment; anything else than its fields is refused. */
export function checkInput(input: unknown): CommentInput {
  const r = only(input, ["bundle", "route", "element", "kind", "excerpt", "text"]);
  const bundle = text(r, "bundle", COMMENT_LIMITS.bundle);
  const route = text(r, "route", COMMENT_LIMITS.route);
  // The start page of a bundle has the empty route.
  if (bundle === "") throw schema("A page is needed.");
  const element = text(r, "element", COMMENT_LIMITS.element, "");
  if (!ELEMENT.test(element)) throw schema("The element is no element ID.");
  const kind = r.kind ?? "paragraph";
  if (!isKind(kind)) throw schema("There is no such kind of place.");
  const body = text(r, "text", COMMENT_LIMITS.text);
  if (body === "") throw new CommentRejected(400, "empty", "The comment is empty.");
  return {
    bundle,
    route,
    element,
    // A place without an element is the page; the page has no element.
    kind: element === "" ? "page" : kind === "page" ? "paragraph" : kind,
    excerpt: [...text(r, "excerpt", Infinity, "")].slice(0, COMMENT_LIMITS.excerpt).join(""),
    text: body,
  };
}

/** Checks a change: a reply (`text`), a state, or both; at least one of the two. */
export function checkChange(input: unknown): CommentChange {
  const r = only(input, ["text", "state"]);
  const reply = text(r, "text", COMMENT_LIMITS.text, "");
  if (r.state !== undefined && !isState(r.state)) throw schema("There is no such state.");
  const state = r.state as CommentState | undefined;
  if (state === undefined && reply === "") {
    throw new CommentRejected(400, "empty", "A reply or a state is needed.");
  }
  return { text: reply, state };
}
