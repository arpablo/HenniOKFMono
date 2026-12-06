/**
 * The actor convention of OKF §7: fields that
 * name who did something use `<producer>/<version>` for agents and tools, or
 * `<scheme>:<id>` for other actors. Only `human:` is a person; the scheme is
 * matched exactly and in lowercase, so `Human:x` is non-human (the safe
 * direction). The id is opaque. Pure.
 */

export type ActorForm = "human" | "team" | "process" | "scheme" | "tool" | "malformed";

export type Actor = {
  raw: string;
  form: ActorForm;
  /** The scheme of `<scheme>:<id>`, as written. */
  scheme: string | null;
  /** The id of `<scheme>:<id>`. */
  id: string | null;
  /** Producer and version of `<producer>/<version>`. */
  producer: string | null;
  version: string | null;
  /** Whether the actor is a person; only `human:` is. */
  human: boolean;
};

const SCHEME_FORM = /^([A-Za-z][A-Za-z0-9+.-]*):(.*)$/;
const TOOL_FORM = /^([^/]+)\/(.+)$/;

const KNOWN: Record<string, ActorForm> = { human: "human", team: "team", process: "process" };

/** Reads an actor; a string with white space, an empty id or neither form is malformed. */
export function parseActor(raw: string): Actor {
  const none = { scheme: null, id: null, producer: null, version: null, human: false };
  if (raw === "" || /\s/.test(raw)) return { raw, form: "malformed", ...none };
  const s = SCHEME_FORM.exec(raw);
  if (s) {
    if (s[2] === "") return { raw, form: "malformed", ...none };
    const form = KNOWN[s[1]] ?? "scheme";
    return { raw, form, ...none, scheme: s[1], id: s[2], human: form === "human" };
  }
  const t = TOOL_FORM.exec(raw);
  if (t) return { raw, form: "tool", ...none, producer: t[1], version: t[2] };
  return { raw, form: "malformed", ...none };
}
