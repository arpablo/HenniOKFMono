---
type: Reference
title: okf-mcp
description: The MCP server that lets an AI agent search and read the bundles.
tags: [packages, reference, mcp, agents]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-mcp` offers the index to agents. [Step 4](../tutorial/step-4-agents.md)
starts it on your own computer, [step 5](../tutorial/step-5-team-wiki.md) serves it
over the network.

# Modules

| Module | What it gives |
| --- | --- |
| `server` | `createOkfMcpServer()` builds the server with its tools. The option `tools` adds your own. |
| `handler` | `createOkfMcpHandler()` answers requests over HTTP. |
| `agents` | `claudeAdd()` and `codexAdd()` give the command that connects an agent, `agentInstructions()` a text that explains the server to it. |
| `skills` | `OKF_SKILLS` are the skills the server brings along. |

# Good to know

The server never changes a bundle. A tool that writes, such as
`propose_page` in step 5, comes from your application and checks by itself
who calls it.
