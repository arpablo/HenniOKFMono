---
type: Guide
title: MCP for agents
description: How an AI agent connects to the OKF Viewer over the Model Context Protocol with an API key of its own, and which tools it gets.
tags: [mcp, agents, api-key, tools]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# The door for agents

An [agent](../glossary.md#agent) reaches the OKF Viewer at the address
`/mcp`, over the [Model Context Protocol](../glossary.md#mcp). Any
client that speaks MCP over Streamable HTTP can connect, such as Claude
Code or Codex.

# One key per agent

The door takes only an [API key](../glossary.md#api-key), never a browser
session, even for reading. The admin creates an account with the role
agent and adds a key on its card. The key starts with `okfa_` and is
shown exactly once. The viewer keeps only a hash of it.

![The card of an agent account with its key](../images/api-key.png)

Keep the key in an environment variable of the computer the agent runs
on, never in a chat. With Claude Code, one command adds the server.

```bash
claude mcp add --scope user --transport http okf-viewer https://<subdomain>.<domain>/mcp --header "Authorization: Bearer $OKF_VIEWER_KEY"
```

Because the key belongs to an account, the user management decides what
the agent may do. Revoke the key or ban the account, and the access ends
at once.

# The tools

Seven tools read the library.

| Tool | What it gives |
| --- | --- |
| `list_bundles` | the bundles with title, OKF version, number of pages and conformance |
| `search` | a ranked shortlist of pages by words, bundle, type and tags, never their whole text |
| `bundle_overview` | the map of a bundle with its types, tags, findings and folders |
| `read_page` | a page with its facts, such as type, status, trust tier, review date, replacement, links, related pages and sections, or one section alone |
| `read_image` | an image of a page, such as a screenshot or a diagram |
| `recent_changes` | the pages that changed last |
| `list_findings` | what a bundle does not follow of OKF |

Three more appear when the admin switches on an extension.
`find_concept` finds a page by its lasting id, `bundle_maps` lists the
reading paths of a bundle and `bundle_hazards` its safety messages.

Four tools work with comments, as the agent's own account.
`list_comments`, `get_comment`, `reply_to_comment` and
`comment_on_page`. The agent's name stands next to what it writes. It
never changes a page.

Every page is also a resource with its Markdown file, under
`okf://page/<bundle>/<route>`. For people the tools give the web address
of every page as `url`, so an answer can link to it.

# How to read well

The server brings the skill `okf-reading`. It asks an agent to cite every
statement with bundle and page, to name the trust tier in the words of the
standard, and never to call a page true or approved. When the bundles do
not answer a question, the agent says so.

The server also brings the skills of the approved plugins
([Skills as plugins](plugins.md)). A program that knows skills over MCP
lists them beside its own. For every other one the tool `read_skill` names
the skills and the ways to take them.

# Open descriptions

Three addresses need no sign-in and hold no data. `/agents.md` explains
how to connect an agent to this very instance. `/llms.txt` is a short
orientation for language models. `/openapi.json` lists every HTTP route.
Often it is enough to give an agent the first link.

Back to [part 5](../agents-and-search.md).
