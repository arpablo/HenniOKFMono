import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { text } from "node:stream/consumers";
import type { ReactNode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { createAccount, createApiKey } from "@okfmono/okf-accounts/users";

const STEP = path.join(import.meta.dirname, "..");
const BASE = "http://localhost:3000";
const PASSWORD = "correct horse battery";
const before = process.cwd();
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wiki-"));

/** The headers of the request that a page answers: those of a guest, or with a session. */
let visitor = new Headers();
vi.mock("next/headers", () => ({ headers: async () => visitor }));

const guest = new Headers();
let ben: Headers;
let agentKey: string;

async function signIn(username: string): Promise<Headers> {
  const { POST } = await import("../app/api/auth/[...all]/route.ts");
  const answer = await POST(
    new Request(`${BASE}/api/auth/sign-in/username`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: BASE },
      body: JSON.stringify({ username, password: PASSWORD }),
    }),
  );
  expect(answer.status).toBe(200);
  const cookies = answer.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
  return new Headers({ cookie: cookies.join("; "), origin: BASE });
}

// The pages read wiki.json and .data of the working directory, as under `next start`.
beforeAll(async () => {
  process.chdir(dir);
  const handbook = path.join(dir, "handbook");
  fs.cpSync(path.join(STEP, "../handbook"), handbook, { recursive: true });
  fs.writeFileSync(
    path.join(handbook, "logo.svg"),
    "<svg xmlns='http://www.w3.org/2000/svg'/>",
  );
  fs.writeFileSync(
    path.join(dir, "wiki.json"),
    JSON.stringify({
      sources: [{ id: "handbook", kind: "directory", directory: handbook, layout: "bundle" }],
    }),
  );
  const { openLibrary, syncLibrary } = await import("../src/library.ts");
  openLibrary();
  await syncLibrary();

  const { openAccounts } = await import("../app/accounts.ts");
  await openAccounts();
  await createAccount({ name: "Ben", username: "ben", password: PASSWORD, role: "user" });
  const agent = { name: "Scribe", username: "scribe", password: PASSWORD } as const;
  const { id } = await createAccount({ ...agent, role: "agent" });
  agentKey = await createApiKey(id, "test", "test");
  ben = await signIn("ben");
});
afterAll(async () => {
  const { closeIndex } = await import("@okfmono/okf-index/read");
  const { closeUsers } = await import("@okfmono/okf-accounts/users");
  closeIndex();
  closeUsers();
  process.chdir(before);
  fs.rmSync(dir, { recursive: true });
});

async function html(page: ReactNode): Promise<string> {
  return text((await prerenderToNodeStream(page)).prelude);
}

async function read(who: Headers, bundle: string, ...route: string[]) {
  visitor = who;
  const { default: Page } = await import("../app/read/[bundle]/[[...route]]/page.tsx");
  return html(await Page({ params: Promise.resolve({ bundle, route }) }));
}

async function media(who: Headers, ...file: string[]) {
  const { GET } = await import("../app/media/[bundle]/[...file]/route.ts");
  const params = Promise.resolve({ bundle: "handbook", file });
  return GET(new Request(BASE, { headers: who }), { params });
}

/** One call of a tool at `/mcp`, with the key of the agent. */
async function callTool(name: string, args: object, headers: Record<string, string>) {
  const { POST } = await import("../app/mcp/route.ts");
  return POST(
    new Request(`${BASE}/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...headers,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name, arguments: args },
      }),
    }),
  );
}

it("a guest is sent to sign in and gets no image", async () => {
  const to = "/sign-in?next=%2Fread%2Fhandbook%2Fmeetings";
  await expect(read(guest, "handbook", "meetings")).rejects.toMatchObject({
    digest: expect.stringContaining(to),
  });
  expect((await media(guest, "logo.svg")).status).toBe(401);
});

it("a member reads a page and can comment it", async () => {
  const page = await read(ben, "handbook", "releases", "release-checklist");
  expect(page).toContain("Run every test and wait for the result.");
  expect(page).toContain("data-comment-body");
  await expect(read(ben, "handbook", "nope")).rejects.toThrow("404");
});

it("a member sees the start page, the search and the images", async () => {
  visitor = ben;
  const { default: Home } = await import("../app/page.tsx");
  expect(await html(await Home())).toContain('href="/read/handbook"');
  const { default: Search } = await import("../app/search/page.tsx");
  const found = await Search({ searchParams: Promise.resolve({ q: "relase" }) });
  expect(await html(found)).toContain("Release checklist");
  expect((await media(ben, "logo.svg")).status).toBe(200);
  expect((await media(ben, "log.md")).status).toBe(404);
});

it("only an admin sees the users", async () => {
  visitor = ben;
  const { default: Users } = await import("../app/users/page.tsx");
  // The page is a component of the package, so it redirects when it renders.
  await expect(html(await Users())).rejects.toMatchObject({
    digest: expect.stringContaining("NEXT_REDIRECT"),
  });
});

it("an agent answers the comment of a member", async () => {
  const { GET, POST } = await import("../app/api/comments/route.ts");
  const comment = {
    bundle: "handbook",
    route: "releases/rollback",
    element: "",
    kind: "page",
    excerpt: "",
    text: "How long may it take?",
  };
  const url = `${BASE}/api/comments`;
  const body = JSON.stringify(comment);
  expect((await POST(new Request(url, { method: "POST", body }))).status).toBe(401);
  const written = await POST(new Request(url, { method: "POST", headers: ben, body }));
  expect(written.status).toBe(201);
  const { id } = (await written.json()) as { id: number };

  const reply = { id, text: "At most one hour." };
  expect((await callTool("reply_to_comment", reply, {})).status).toBe(401);
  const key = { authorization: `Bearer ${agentKey}` };
  expect((await callTool("reply_to_comment", reply, key)).status).toBe(200);

  const query = "?bundle=handbook&route=releases/rollback";
  const list = await GET(new Request(url + query, { headers: ben }));
  expect(await list.text()).toContain("At most one hour.");
});
