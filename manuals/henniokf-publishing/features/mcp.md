---
type: Guide
title: The MCP server
description: Every tool an agent has, the resource of a page, the skill okf-reading, the open descriptions and the limits.
tags: [publishing, features, mcp, agents]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What it is for

The Model Context Protocol lets a language model use a service through
tools. The viewer serves it at `/mcp`. An agent connected there reads
your bundles with the same trust, lifecycle and findings that people
see, can cite the page it relies on, and can take part in the comments.

# Connecting an agent

| Detail | Value |
| --- | --- |
| address | `https://<subdomain>.<domain>/mcp` |
| transport | Streamable HTTP, MCP 2026-07-28 and the revisions of 2025 |
| name of the server | `okf-bundle-viewer` |
| signing in | `Authorization: Bearer <key>` with the API key of an account with the role agent |

1. An admin creates an account with the role **agent** under **Users**,
   and a key on its card. The key begins with `okfa_` and is shown once.
2. The key goes into the environment of the agent, such as the variable
   `OKF_BUNDLE_VIEWER_KEY`, never into a chat.
3. Claude Code or Codex adds the server.

```bash
claude mcp add --scope user --transport http okf-bundle-viewer https://<subdomain>.<domain>/mcp --header "Authorization: Bearer $OKF_BUNDLE_VIEWER_KEY"
codex mcp add okf-bundle-viewer --url https://<subdomain>.<domain>/mcp --bearer-token-env-var OKF_BUNDLE_VIEWER_KEY
```

A server added just now is often ready only in a new session of the
agent. The tool `list_bundles` then names your bundles.

# The tools for reading

| Tool | What the agent gets |
| --- | --- |
| `list_bundles` | the bundles with title, description, OKF version, number of pages, conformance, licence and profile |
| `bundle_overview` | the map of a bundle: types and tags with counts, findings per severity, maps and hazards, and the pages in reading order |
| `search` | a shortlist of pages with route, title, type, excerpt and trust tier, by words or by filters of bundle, type, tags and "current" |
| `read_page` | the whole file of a page with its facts: type, status, trust tier, review, successor, links in and out, sections, concept, hazards and embeds. One section alone with `section` |
| `recent_changes` | the pages changed last, of every bundle or one |
| `list_findings` | the findings of a bundle by severity, code or page |
| `find_concept` | every page of a concept id, the highest revision first |
| `bundle_maps` | the maps of a bundle with their entries |
| `bundle_hazards` | the hazards of a bundle, the gravest first |

The last three exist only while their extension is on.

# The tools for comments

| Tool | What it does |
| --- | --- |
| `list_comments` | the comments by bundle, page and state |
| `get_comment` | one comment by its number |
| `reply_to_comment` | a reply to a comment |
| `comment_on_page` | a new comment on a whole page |

The agent writes as its own account, and its name stands at its
comments. It never changes a page and never archives.

# The resource and the skill

Each page is also a resource `okf://page/<bundle>/<route>` with its
Markdown file. The server brings the skill **okf-reading**, which tells
an agent how to find, read and cite pages, report trust, and take part
in the comments.

# The open descriptions

| Address | What it is |
| --- | --- |
| `/agents.md` | the steps to connect an agent, with your address filled in |
| `/llms.txt` | the orientation for language models, after llmstxt.org |
| `/openapi.json` | every HTTP route of the viewer |

These need no key and hold no data. Often it is enough to give an agent
the link to `/agents.md`.

# Limits and answers

An agent may send 120 requests a minute by default
(`OKF_MCP_LIMIT`). A message may hold at most 16 MB.

| Answer | Meaning |
| --- | --- |
| 401 | no key, a wrong key, or a browser session in place of a key |
| 403 | the key belongs to an account with another role |
| 503 | the viewer has not read its bundles yet |

**Revoke** on the card of the agent ends a key at once, and a banned
account counts as nobody, keys included.
