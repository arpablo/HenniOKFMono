import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { splitFrontMatter } from "@okfmono/okf/front-matter";
import { bundleRoot, getBundle, pageByRoute, readPageSource } from "@okfmono/okf-index/read";

/** The one bundle the wiki writes to. Its source in `wiki.json` must be a directory. */
export const OWN_BUNDLE = "handbook";
const FOLDER = ".data/proposals";

export type Proposal = {
  id: string;
  /** The page, and its text when the agent wrote the proposal. */
  route: string;
  title: string;
  before: string;
  after: string;
  reason: string;
  /** The comment that asked for the change, if any. */
  comment: number | null;
  agent: string;
  created: string;
};

const fileOf = (id: string) => path.join(FOLDER, `${id}.json`);

function readOwnPage(route: string) {
  const bundle = getBundle(OWN_BUNDLE);
  const page = bundle && pageByRoute(OWN_BUNDLE, route);
  const source = page && readPageSource(bundle, page);
  // Only a concept has front matter, which says who wrote it and who checked it.
  if (!bundle || !source?.block || page?.kind !== "concept") {
    throw new Error(`There is no page "${route}" in the bundle "${OWN_BUNDLE}" to change.`);
  }
  return { page, source, file: path.join(bundleRoot(bundle), page.file) };
}

/** Keeps a new text for a page until an admin decides. The page itself stays as it is. */
export function propose(
  input: Pick<Proposal, "route" | "reason" | "comment" | "agent"> & { text: string },
): Proposal {
  const { page, source } = readOwnPage(input.route);
  if (splitFrontMatter(input.text).opened) {
    throw new Error("Send the text of the page without its front matter.");
  }
  const after = `\n${input.text.trim()}\n`;
  if (after === source.body) throw new Error("This is the text the page has already.");
  const { route, reason, comment, agent } = input;
  const created = new Date().toISOString();
  const id = randomUUID();
  const proposal = { id, route, title: page.title, before: source.body, after, reason };
  const whole: Proposal = { ...proposal, comment, agent, created };
  fs.mkdirSync(FOLDER, { recursive: true });
  fs.writeFileSync(fileOf(id), JSON.stringify(whole, null, 2));
  return whole;
}

/** The open proposals, the oldest first. */
export function listProposals(): Proposal[] {
  if (!fs.existsSync(FOLDER)) return [];
  return fs
    .readdirSync(FOLDER)
    .map((name) => JSON.parse(fs.readFileSync(path.join(FOLDER, name), "utf8")) as Proposal)
    .sort((a, b) => a.created.localeCompare(b.created));
}

export function findProposal(id: string): Proposal | null {
  return listProposals().find((proposal) => proposal.id === id) ?? null;
}

export function removeProposal(id: string): void {
  if (findProposal(id)) fs.rmSync(fileOf(id));
}

/** Sets a top-level key of the front matter and leaves every other line as it is. */
function setKey(block: string, key: string, value: string): string {
  const old = new RegExp(`^${key}:.*(\\n[ \\t-].*)*`, "m");
  const line = `${key}: ${value}`;
  return old.test(block) ? block.replace(old, () => line) : `${block}\n${line}`;
}

/** Writes the new text into the bundle, with who wrote and who checked it, and into its log. */
export function applyProposal(proposal: Proposal, admin: string): void {
  const { page, source, file } = readOwnPage(proposal.route);
  if (source.body !== proposal.before) {
    throw new Error("The page has changed since. Reject the proposal and ask for a new one.");
  }
  const now = new Date().toISOString();
  const by = (actor: string, at: string) =>
    `{ by: ${JSON.stringify(actor)}, at: ${JSON.stringify(at)} }`;
  let block = setKey(
    source.block!,
    "generated",
    by(`process:${proposal.agent}`, proposal.created),
  );
  block = setKey(block, "verified", `[${by(`human:${admin}`, now)}]`);
  fs.writeFileSync(file, `---\n${block}\n---\n${proposal.after}`);

  const log = path.join(bundleRoot(getBundle(OWN_BUNDLE)!), "log.md");
  const day = `## ${now.slice(0, 10)}\n`;
  const entry = `* **Update**: [${page.title}](${page.file}), proposed by ${proposal.agent}.\n`;
  const text = fs.existsSync(log) ? fs.readFileSync(log, "utf8") : "# Update Log\n";
  fs.writeFileSync(
    log,
    text.includes(day)
      ? text.replace(day, () => day + entry)
      : text.replace(/^# .*\n/m, (title) => `${title}\n${day}${entry}`),
  );
}

export type Line = { kind: "same" | "removed" | "added"; text: string };

/** The lines of two texts side by side: what stays, what goes and what comes. */
export function compare(before: string, after: string): Line[] {
  const a = before.trim().split("\n");
  const b = after.trim().split("\n");
  // common[i][j]: how many lines a from i and b from j have in common.
  const common = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }
  const lines: Line[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push({ kind: "same", text: a[i++] });
      j++;
    } else if (j === b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) {
      lines.push({ kind: "removed", text: a[i++] });
    } else {
      lines.push({ kind: "added", text: b[j++] });
    }
  }
  return lines;
}
