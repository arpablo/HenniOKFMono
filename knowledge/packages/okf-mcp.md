---
type: Package
title: "@okfmono/okf-mcp"
description: An MCP server that reads the index of OKF bundles, for agents with an access token, in the protocol 2026-07-28 with the skills extension and, for older clients, in stateless Streamable HTTP of the 2025 era.
tags: [package, mcp, agents, skills, search]
generated: { by: claude-code/2.1.337, at: "2026-12-06T14:00:00Z" }
---

# What it is for

`@okfmono/okf-mcp` lets an agent find and read the pages of the bundles
in the index of [@okfmono/okf-index](okf-index.md). It is built on
`@modelcontextprotocol/server` 2.4 and only reads. How it fits with the
accounts is in [Accounts, comments and MCP](../concepts/accounts-and-mcp.md).

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `server` | the MCP server: seven read-only tools, the resource of a page, the skills | `OkfMcpOptions`, `createOkfMcpServer()`, `skillCatalog()`, `pageUri()`, `PAGE_URI_PREFIX`, `MCP_LIMIT` |
| `handler` | a handler in the shape of `fetch`: Bearer authentication, then the server for each request | `createOkfMcpHandler()`, `OkfMcpHandler`, `OkfMcpHandlerOptions`, `McpCaller` |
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

# Protocol versions

`createOkfMcpHandler()` uses `createMcpHandler()` of the SDK with
`legacy: "stateless"`. One address serves:

- the protocol **2026-07-28** with `server/discover` and the extension
  `io.modelcontextprotocol/skills` (`skills/list`, `skills/get`);
- **Streamable HTTP of the 2025 era** (2025-11-25 back to 2024-11-05),
  without sessions, for clients that still speak it, such as the SDK 1.

The older transport HTTP+SSE of 2024-11-05 is not served: the SDK 2 no
longer has it. Without a valid token the answer is 401 with a challenge
`WWW-Authenticate: Bearer`.

# Tests

`packages/okf-mcp/test/mcp.test.ts`: 401 without a token; a client pinned
to 2026-07-28 lists the tools, searches, reads and reads a resource; the
skills; a client of the SDK 2 in 2025 mode and a client of the SDK 1.
