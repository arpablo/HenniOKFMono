---
type: Guide
title: MCP for agents
description: How an AI agent connects to the OKF Viewer over the Model Context Protocol with an API key, which tools it gets for reading and for comments, the skill and the resources, and the open descriptions at /agents.md and /llms.txt.
tags: [mcp, agents, api-key, llms]
generated: { by: claude-code/2.1.339, at: "2026-12-12T10:00:00Z" }
---

# The door for agents

An [agent](../glossary.md#agent) reaches the OKF Viewer at `/mcp`, the
endpoint of the [Model Context Protocol](../glossary.md#mcp). It speaks
the revision 2026-07-28 with skills, and the Streamable HTTP of the 2025
revisions, without a session. The handbook of the OKF Viewer gives the
commands for Claude Code and Codex; another client needs the transport
Streamable HTTP, the address and the key.

# One key per agent account

The endpoint takes only an [API key](../glossary.md#api-key), never a
browser session, even for reading. The admin creates an account with the
role agent and a key on its card. The key begins with `okfa_` and is
shown only once; the OKF Viewer keeps a hash of it.

![The card of an agent account with its key "Claude Code", the button Revoke, and a new key shown once, covered here](../images/api-key.png)

The key belongs in an environment variable of the computer the agent
runs on, never in a chat or a shared file. With Claude Code, one command
adds the server:

```bash
claude mcp add --scope user --transport http okf-bundle-viewer https://<subdomain>.<domain>/mcp --header "Authorization: Bearer $OKF_BUNDLE_VIEWER_KEY"
```

Because the key belongs to an account, the user management decides what
the agent may do. Revoking the key, banning the account or changing its
role ends the access at once.

# The tools

Six tools only read. Fewer tools help small models, so each one does a
whole step.

| Tool | What it gives |
| --- | --- |
| `list_bundles` | the bundles with title, OKF version, number of pages and conformance |
| `search` | a short list of pages by words, bundle, type and tags, optionally without deprecated pages, never their whole text |
| `bundle_overview` | the map of a bundle with its types, tags, findings and folders |
| `read_page` | a page with its facts, such as type, status, trust tier, review date, replacement, tags, links, siblings and sections, or one section alone |
| `recent_changes` | the pages changed last |
| `list_findings` | what a bundle does not follow of OKF |

The description of `search` names the bundles, the types and the most
frequent tags the agent may see. A model then takes the values of a
filter from the tool itself and does not guess them.

Four tools work with the comments, as the agent's own account:
`list_comments`, `get_comment`, `reply_to_comment` and
`comment_on_page`. The agent's name stands at what it writes, like a
person's. It never changes a page, and archiving stays with the admin.

Each page is also a resource, `okf://page/<bundle>/<route>`, with its
Markdown file. The server brings the skill `okf-reading`, which tells an
agent how to find, read and cite pages, how to report trust in the words
of the standard, and how to take part in the comments.

# Rules for reading well

The instructions ask an agent to cite every statement with its bundle
and route, to name the trust tier as human-reviewed, machine-confirmed
or unverified, and never to call a page "true" or "approved". A
deprecated page is outdated, a draft is not final, and when the bundles
do not answer a question, the agent says so instead of filling the gap.

# Open descriptions

Three addresses need no sign-in and hold no data and no key:

- `/agents.md` holds the instructions for agents, with the address of
  the instance filled in: how to connect Claude Code, Codex or another
  client, the tools and the rules. Often it is enough to give an agent
  this one link.
- `/llms.txt` is a short orientation for language models, after
  llmstxt.org: what the application is, its interfaces and its pages.
- `/openapi.json` lists every HTTP route with its inputs.

Back to the [article](../article.md).
