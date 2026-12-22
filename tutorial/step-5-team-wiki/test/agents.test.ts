import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { afterAll, beforeAll, expect, it } from "vitest";

const STEP = path.join(import.meta.dirname, "..");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));
const handbook = path.join(dir, "handbook");
const client = new Client({ name: "test", version: "1" });

/** Calls a tool as an agent does and returns its text. */
async function call(name: string, args: Record<string, unknown> = {}): Promise<string> {
  const { content, isError } = await client.callTool({ name, arguments: args });
  const text = content.map((part) => (part.type === "text" ? part.text : "")).join("");
  expect(isError, text).not.toBe(true);
  return text;
}

beforeAll(async () => {
  fs.cpSync(path.join(STEP, "../handbook"), handbook, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "wiki.json"),
    JSON.stringify({
      sources: [{ id: "handbook", kind: "directory", directory: "handbook", layout: "bundle" }],
    }),
  );
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [path.join(STEP, "wiki.ts"), "mcp", dir],
      cwd: os.tmpdir(),
      env: { WIKI_URL: "http://localhost:3000" },
    }),
  );
});
afterAll(async () => {
  await client.close();
  fs.rmSync(dir, { recursive: true });
});

it("an agent fills the index, searches and reads a page", async () => {
  expect(client.getInstructions()).toContain("the wiki of our team");
  expect(await call("sync_wiki")).toBe("1 bundles, 4 pages");
  expect(await call("search", { query: "restore backup" })).toContain("Rolling back");
  const page = await call("read_page", { bundle: "handbook", route: "releases/rollback" });
  expect(page).toContain("http://localhost:3000/read/handbook/releases/rollback");
});

it("a page that changed is there after the next sync", async () => {
  fs.appendFileSync(
    path.join(handbook, "meetings.md"),
    "\nThe retrospective is on Thursday.\n",
  );
  await call("sync_wiki");
  expect(await call("search", { query: "retrospective" })).toContain("Meetings");
});
