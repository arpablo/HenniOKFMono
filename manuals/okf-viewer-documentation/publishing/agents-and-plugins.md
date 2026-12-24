---
type: Guide
title: Agents and plugins
description: The MCP server for language models, API keys, the open descriptions for agents, the semantic search, and the skills of a bundle as plugins.
tags: [publishing, agents, mcp, plugins, search]
generated: { by: claude-code/2.1.353, at: "2026-12-24T11:10:00Z" }
---

# Readers that are machines

Your bundles can serve AI agents as well as people. They connect over
MCP, find pages by words or by meaning, and install the skills of your
bundles as plugins.

# Why agents

Some readers ask a language model instead of reading the pages. The viewer
lets an agent, such as Claude Code or Codex, read your bundles with the
same trust marks and lifecycle that people see. It can then cite a page
and say whether a person verified it.

# The MCP server

The viewer serves the Model Context Protocol at `/mcp`. An agent signs
in with an API key of an account with the role **agent**.

1. Create an account with the role agent under **Users**.
2. On its card, create a key with a label. The key starts with `okfa_`
   and is shown only once. **Revoke** ends it.
3. Hand the key to whoever connects the agent, outside any chat.

```bash
claude mcp add --scope user --transport http okf-bundle-viewer https://<subdomain>.<domain>/mcp --header "Authorization: Bearer $OKF_BUNDLE_VIEWER_KEY"
```

| Tool | What the agent gets |
| --- | --- |
| `list_bundles`, `bundle_overview` | your bundles, their licences, conformance and structure |
| `search`, `read_page`, `recent_changes` | pages with their trust tier, status, links, sections, hazards and embeds |
| `read_image` | an image of a page, such as a screenshot or a diagram |
| `list_findings` | what to fix in a bundle |
| `find_concept`, `bundle_maps`, `bundle_hazards` | concept ids, maps and hazards, while their extensions are on |
| `list_comments`, `get_comment`, `reply_to_comment`, `comment_on_page` | the comments, to read and to answer |

An agent cannot change a bundle through the viewer. It reads and it
comments.

# Open descriptions

Three addresses need no key and contain no data. They tell an agent how
to use your viewer, with your address filled in.

| Address | What it is |
| --- | --- |
| `/llms.txt` | the orientation for language models |
| `/agents.md` | the steps to connect an agent |
| `/openapi.json` | every HTTP route of the viewer |

Often it is enough to give an agent the link to `/agents.md`.

# The semantic search

With `OKF_EMBEDDING_MODEL=multilingual-e5-small` the viewer computes a
vector for every page on the server itself and mixes pages close in
meaning into the search of agents and readers, also across languages. The model is
fetched once, about 135 MB, and no page leaves the server for it.
Without the variable, the search finds by words only.
[The semantic search](../agents/semantic-search.md#choosing-the-model) names
two larger models.

# Skills as plugins

When your bundle holds pages of the type `OKF-Skill`, the viewer makes
plugins for Claude Code and Codex from them ([Beyond plain OKF](beyond-plain-okf.md)).
Nothing is offered by itself. As an admin you open **Settings**
and there the tile **Plugin releases**, read the files of a candidate and
approve it. The page **Plugins** then lists it with the commands for
your address. An approved plugin needs no account.
An agent connected over MCP can take the approved skills from there
([Skills over MCP](../agents/plugins.md#skills-over-mcp)).

![The page Plugins](../images/plugins.png)

| Address | What it is |
| --- | --- |
| `/plugins/install.md` | the instructions for an agent |
| `/plugins/marketplace.json` | the marketplace for Claude Code |
| `/plugins/marketplace.zip` | the marketplace as a folder, for Codex |
| `/plugins/<plugin>.zip` | one plugin |

```bash
claude plugin marketplace add https://<subdomain>.<domain>/plugins/marketplace.json
```

A change to a skill in your bundle makes a new candidate, which you
approve as the next version. Claude Code fetches plugins over `https`
only.

[The MCP server](../agents/tools.md) and [Plugins from skills](../agents/plugins.md)
describe both in full.
