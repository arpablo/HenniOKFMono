---
type: Package
title: "@okfmono/okf-mcp"
description: An MCP server that reads the index of OKF bundles, for agents with the API key of an account with the role agent, in the protocol 2026-07-28 with the skills extension and, for older clients, in Streamable HTTP of the 2025 era without a session.
tags: [package, mcp, agents, skills, search]
generated: { by: claude-code/2.1.337, at: "2026-12-07T14:00:00Z" }
---

# What it is for

`@okfmono/okf-mcp` lets an agent find and read the pages of the bundles
in the index of [@okfmono/okf-index](okf-index.md). It is built on
`@modelcontextprotocol/server` 2.4 and only reads. How it fits with the
accounts is in [Accounts, comments and MCP](../concepts/accounts-and-mcp.md).

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `server` | the MCP server: seven read-only tools, the resource of a page, the skills | `OkfMcpOptions`, `createOkfMcpServer()`, `skillCatalog()`, `pageUri()`, `PAGE_URI_PREFIX`, `MCP_LIMIT`, `NO_INDEX` |
| `handler` | a handler in the shape of `fetch`, free of a framework: the gate, then a server for each request | `createOkfMcpHandler()`, `OkfMcpHandler`, `OkfMcpHandlerOptions`, `McpCaller`, `MCP_MAX_BYTES` |
| `agents` | the instructions for agents that an application delivers at `/agents.md`: what it shows, setting up Claude Code, Codex or another harness with the key in a variable, the tools, reading well, fixed rules, the messages; with the base address, the name of the application and of the server | `agentInstructions()`, `keyVariable()`, `AgentInstructionsInput` |
| `skills` | the skill `okf-reading`: how to find, read and cite pages and report trust in the words of the standard | `OKF_SKILLS` |

# Tools and resources

| Tool | What |
| --- | --- |
| `list_bundles` | the bundles with title, OKF version, page count and conformance |
| `search` | the full-text search, by bundle and type, at most `MCP_LIMIT` (50) hits |
| `read_page` | a page by bundle and route: front matter, trust tier, lifecycle, staleness and body |
| `page_links` | the links out of a page and into it |
| `bundle_outline` | the outline of a bundle |
| `list_tags` | the tags of a bundle with their counts |
| `pages_with_tag` | the pages with a tag |

Every tool carries `readOnlyHint`. Each page is also a resource
`okf://page/<bundle>/<route>`. An application can restrict the bundles
(`bundles`) and add skill files (`skills`) of its own.

# The handler

`createOkfMcpHandler()` takes the options of the server and `identify`, a
function of the application that names the caller of a request: its id,
username, how it was recognized (`via`) and whether it may use MCP. In
this order it answers:

| Case | Answer |
| --- | --- |
| a method other than POST | 405 with `Allow: POST`; the server keeps no session |
| no caller, or one recognized by a session cookie and not by an API key | 401 |
| a caller that may not use MCP | 403 |
| no index | 503 |
| `Content-Length` over 16 MB (`MCP_MAX_BYTES`) | 413 |

Both refusals come before the server sees the request.

# Protocol versions

One address serves:

- the protocol **2026-07-28** with `server/discover` and the extension
  `io.modelcontextprotocol/skills` (`skills/list`, `skills/get`), through
  `createMcpHandler()` of the SDK with `legacy: "reject"` and
  `responseMode: "json"`, created at the first request;
- **Streamable HTTP of the 2025 era** (2025-11-25 back to 2024-11-05),
  without a session, through a server and a
  `WebStandardStreamableHTTPServerTransport` for each request, answered
  as JSON. A request belongs to 2025 when it is a batch or its `_meta`
  carries no protocol version; the handler decides this itself, because
  `isLegacyRequest` of the SDK 2.4 takes every request for a new one when
  the limit of the body is above 4 MiB.

The older transport HTTP+SSE of 2024-11-05 is not served: the SDK 2 no
longer has it.

# Tests

`packages/okf-mcp/test/mcp.test.ts`: 401 without a key and with a
session only, 403 for a caller that may not use MCP, 413, 405 for GET and
DELETE; a client pinned
to 2026-07-28 lists the tools, searches, reads and reads a resource; the
skills; a client of the SDK 2 in 2025 mode and a client of the SDK 1.
