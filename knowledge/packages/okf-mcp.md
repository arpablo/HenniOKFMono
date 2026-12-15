---
type: Package
title: "@okfmono/okf-mcp"
description: An MCP server that reads the index of OKF bundles and, where the application hands over its comments, reads and writes comments, for agents with the API key of an account with the role agent, in the protocol 2026-07-28 with the skills extension and, for older clients, in Streamable HTTP of the 2025 era without a session.
tags: [package, mcp, agents, skills, search]
generated: { by: openai:codex, at: "2026-12-15T09:52:00Z" }
---

# What it is for

`@okfmono/okf-mcp` lets an agent find and read the pages of the bundles
in the index of [@okfmono/okf-index](okf-index.md). It is built on
`@modelcontextprotocol/server` 2.4 and never changes a bundle; where the
application hands it its comments, an agent also reads, writes and
answers comments on the pages. How it fits with the
accounts is in [Accounts, comments and MCP](../concepts/accounts-and-mcp.md).

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `server` | the MCP server: nine read-only tools, the comment tools where `comments` is given, the resource of a page, the skills | `OkfMcpOptions`, `McpSemantic`, `FUSION_CANDIDATES`, `RRF_K`, `createOkfMcpServer()`, `skillCatalog()`, `pageUri()`, `PAGE_URI_PREFIX`, `MCP_LIMIT`, `VOCABULARY_LIMITS`, `SIBLINGS_LIMIT`, `FINDINGS_LIMIT`, `NO_INDEX` |
| `handler` | a handler in the shape of `fetch`, free of a framework: the gate, then a server for each request, built for the caller | `createOkfMcpHandler()`, `OkfMcpHandler`, `OkfMcpHandlerOptions`, `McpCaller`, `MCP_MAX_BYTES` |
| `comments` | the comment tools over a store the application hands over, acting as the account of the request | `McpCaller`, `McpComment`, `McpCommentStore`, `McpComments`, `McpCommentResult`, `registerCommentTools()`, `MCP_COMMENT_LIMIT`, `MCP_COMMENT_TEXT`, `MCP_COMMENT_STATES` |
| `agents` | the instructions for agents that an application delivers at `/agents.md`: what it shows, setting up Claude Code, Codex or another harness with the key in a variable, the tools, reading well, fixed rules, the messages; with the base address, the name of the application and of the server, and, where `plugins` names the address of the instructions for plugins, a section that points there | `agentInstructions()`, `keyVariable()`, `AgentInstructionsInput` |
| `skills` | the skill `okf-reading`: how to find, read and cite pages, report trust in the words of the standard, and read concepts with an id of the OKF Structured Concept Profile | `OKF_SKILLS` |

# Tools and resources

The set of tools is small on purpose (decision 81): a small model chooses
better among few tools that each do a whole step.

| Tool | What |
| --- | --- |
| `list_bundles` | the bundles with title, OKF version, page count, conformance and the profile a bundle declares |
| `search` | a shortlist of pages, never their text: with `query` the full-text search, which lets the pages with any of the words follow when too few hold every word and names that in `mode` (`all-words` or `any-word`). Where the application hands in `semantic` and it is ready, the pages closest in meaning are mixed in by reciprocal rank fusion over 50 pages of each ranking, under the same filters and bundles, and `mode` is `hybrid`; `semantic` reports `off`, `indexing`, `unavailable` or `ready`. Without `query` the pages under the filters by bundle and title; filters `bundle`, `type`, `tags` (every one, in the normal form of `normalizeTag()`) and `current`; at most `MCP_LIMIT` (50) hits. Its description is written for each request and names the bundles, the types and the most frequent tags the agent may see, each with its count, at most `VOCABULARY_LIMITS` of each, so that a small model takes the values of the filters from the tool |
| `bundle_overview` | the map of a bundle: title, description, OKF version, profile, pages and concepts, the types (`typeCounts()`) and tags with their counts, the most frequent first, the findings per severity and `conformant`, the number of maps and hazards while their extensions are on, and the outline with depth and route |
| `read_page` | a page by bundle and route: front matter, trust tier, lifecycle, staleness and body. For a concept with an id also `concept`, with id, revision, language, relations, copies, translations and a page of a higher revision, as far as the agent may see their bundles. `siblings` names the other pages under the same node of the outline (at most `SIBLINGS_LIMIT`), `sections` the sections of the body (`sections()` of `@okfmono/okf/markdown`) with id, the words of the heading and depth; with `section`, an id or the words of a heading, `text` is that section alone and `section` its id, and a section that is not there is an error that names the ids. `hazards` lists the hazards that belong to the page, the gravest first, each with level, title, description, bundle, route and `uri`. While the extension `embeds` is on, `embeds` lists the pages whose text the page takes in, each with route, title, section, line and `uri`, and with `resolved: true` the answer holds `resolved`, the body with those texts set in (`resolvedBody()` of `@okfmono/okf/embeds`) |
| `recent_changes` | the pages changed last (`recentPages()` of `@okfmono/okf-index/recent`), the latest first, of every bundle the agent may see or of one, with `since` (ISO 8601) and `limit` (at most 50) |
| `list_findings` | the findings of a bundle with `stale` of now: per finding the code, severity, rule, file, route, line and text, with the counts per severity and `conformant`; narrowed by `severity`, `code` or `route`; at most `FINDINGS_LIMIT` findings, `total` counts all. `findingText` of the options changes each text, so that an application takes the paths of its server out |
| `find_concept` | every page that carries a concept id of the OKF Structured Concept Profile, in every bundle the agent may see, the highest revision first, each with the `type` of its page |
| `bundle_maps` | the maps of a bundle, its concepts of the type `OKF-Map`, each with its entries nested and in order |
| `bundle_hazards` | the hazards of a bundle, its concepts of the type `OKF-Hazard`, the gravest first, each with its level and the pages it applies to |
| `list_comments` | the comments the account may see, the latest change first, by bundle, page and state (open by default, `archived`, `all`), with `limit` (at most 50) and `offset`; each with page, `uri`, place, state, author, text and replies |
| `get_comment` | one comment by its number |
| `comment_on_page` | a new comment on a whole page, as the account |
| `reply_to_comment` | a reply to a comment, as the account |

The nine tools of reading carry `readOnlyHint`; `comment_on_page` and
`reply_to_comment` do not. Each page is also a resource
`okf://page/<bundle>/<route>`. An application can restrict the bundles
(`bundles`), add skill files (`skills`) of its own, and hand over its
comments (`comments`).

# Comments

The package keeps no comments and knows no roles. `comments` is a
function of the application that takes the caller of a request and gives
a store acting as its account (`list`, `get`, `create`, `reply`), or null
where the account does not comment; then the four tools are absent. The
caller carries what the application needs in `account`, which the package
does not read. The tools keep to the bundles of `bundles`: a comment on a
bundle the agent may not see does not exist for it. `list` takes the
page, the state, the bundles (null for every one), `limit` and `offset`
and gives one page with the number that match, so that the store
filters, counts and pages. The comment tools write: `comment_on_page`
and `reply_to_comment` write as the account of the key, never a bundle.
A refusal of the
store (`{ error }`) becomes an error of the tool with its message.
Archiving and reopening are not tools. In
[@okfmono/okf-next](okf-next.md), `mcpComments` hands over the store of
[@okfmono/okf-comments](okf-comments.md).

# The handler

`createOkfMcpHandler()` takes the options of the server and `identify`, a
function of the application that names the caller of a request: its id,
username, how it was recognized (`via`), whether it may use MCP, and the
account for the comments. The caller reaches the server of the request
through `authInfo.extra` (2026-07-28) or directly (2025). In this order it
answers:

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
to 2026-07-28 lists the tools, searches, reads and reads a resource, finds the vocabulary in the description of `search`, searches by tags and without words, answers a whole question with the mode `any-word`, mixes in a semantic ranking handed in (the fusion by rank, the filters and bundles for its hits, the lexical answer while it is not ready), reads one section with the siblings, and names the pages changed last; the
skills; a client of the SDK 2 in 2025 mode and a client of the SDK 1;
the comment tools over a store in memory: absent without one, listed,
read, written and answered, a bundle the agent may not see hidden, a
refusal of the store as an error, in both protocols.

# Extensions

The server registers `find_concept` only while the extension `scp` was on
when the index was built, `bundle_maps` only while `maps` was and
`bundle_hazards` only while `hazards` was, and `read_page` gives `embeds`
and `resolved` only while `embeds` was
(`extensionOn()` of `@okfmono/okf-index/read`). `agentInstructions()` takes
`extensions` and leaves the rows of these tools out of its table
accordingly. The skill `okf-reading` keeps its sections on all of them.

# Freshness of a page

The `read_page` result includes `changedSinceIndex`. A true value warns
that indexed details may be stale even when the file can be read.
A missing file gives null. Refresh the index before relying on changed
metadata. Publication of a plugin grants no access to this tool.
