---
type: Tutorial
title: Step 4, let an agent read
description: An AI agent such as Claude Code searches and reads the wiki over MCP, and starts the sync itself.
tags: [tutorial, mcp, agents]
generated: { by: claude-code/2.1.356, at: "2026-12-22T22:40:00Z" }
---

# What you get

People read the wiki in the browser. An AI agent reads it over the
[Model Context Protocol](https://modelcontextprotocol.io), MCP for short.
You ask the agent how your team rolls back a release, and it looks into the
handbook instead of guessing.

The command line gets one command more, `mcp`. You do not call it yourself.
The agent starts it and talks to it over standard input and output. So
nothing listens on the network, and no key is needed.

```bash
cd tutorial/step-4-agents
node wiki.ts sync
claude mcp add team-wiki -- node "$PWD/wiki.ts" mcp
```

The last line is for [Claude Code](https://code.claude.com). Another agent
that starts MCP servers needs the same command, `node` with the full path
of `wiki.ts` and the word `mcp`.

One package joins, `@okfmono/okf-mcp`. In your own application it goes into
`dependencies` together with `@modelcontextprotocol/server` and `zod`,
followed by `npx npm@11 install` in the root.

# Build the server

`createOkfMcpServer()` returns a server that already has its tools. Among
them are `list_bundles`, `search` and `read_page`. They read the index of
[step 2](step-2-search.md), and none of them changes a bundle.

You give the server a name and tell the agent what the wiki is for:

```ts
const options = {
  name: "team-wiki",
  version: "0.1.0",
  instructions:
    "This is the wiki of our team. Look here first when a question is about how we work, and name the page you took the answer from.",
};
```

The agent reads the `instructions` when it connects. Write there when it
should look into the wiki, because it decides by that text.

# Add a tool of your own

The server is an ordinary `McpServer` of the MCP SDK, so your application
can add tools. This one lets the agent read the sources again after a page
has changed:

```ts
  const server = await createOkfMcpServer(options, null, WEBSITE);
  server.registerTool(
    "sync_wiki",
    {
      title: "Sync the wiki",
      description: "Reads the sources of the wiki again. Call it after a page has changed.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    async () => ({ content: [{ type: "text", text: await syncLibrary() }] }),
  );
```

The `null` stands for the account of the agent. There are no accounts yet,
so there is none.

# Serve it

Two calls connect the server with the agent:

```ts
export function serveAgents(): void {
  openLibrary();
  serveStdio(createServer);
}
```

From now on standard output belongs to the protocol. A `console.log()` in
this command would break the conversation, so write messages with
`console.error()`.

An agent starts the command from the folder you work in, not from the
folder of the wiki. The paths in `wiki.json` would then lead nowhere. So
`wiki.ts` changes the folder first:

```ts
    process.chdir(rest[0] ?? import.meta.dirname);
    serveAgents();
```

# Link to the website

The agent can name the address of a page, so that you can check its answer
with one click. It needs to know where the website of
[step 3](step-3-read.md) runs:

```bash
claude mcp add team-wiki --env WIKI_URL=http://localhost:3000 -- node "$PWD/wiki.ts" mcp
```

If you added the server before, remove it first with
`claude mcp remove team-wiki`.

# Try it

`claude mcp get team-wiki` shows whether the connection works. Then start
Claude Code and ask:

```text
What do we do when a new version causes trouble?
```

The answer stands on the page
[Rolling back](https://github.com/arpablo/HenniOKFMono/blob/main/tutorial/handbook/releases/rollback.md)
of the Team Handbook. Change that page, ask the agent to sync the wiki and
ask again.

The agent can read everything that the index holds. Whoever can start the
command can read the files too, so nothing is lost by that. An agent that
reads over the network needs a key, and step 5 gives it one.

In the root of the repository `npx vitest run tutorial/step-4-agents` runs
the tests of the step.
