---
type: Guide
title: Connecting an agent
description: What an agent needs, the sentence with which it connects itself, the commands for Claude Code and Codex, and the answers of the server.
tags: [agents, mcp, api-key, claude-code, codex]
generated: { by: claude-code/2.1, at: "2026-12-22T20:00:00Z" }
---

# Let the agent do it

An agent with a shell, such as Claude Code or Codex, connects itself. Give
it this sentence.

```text
Read https://<subdomain>.<domain>/connect.md and connect yourself to this OKF Viewer: add its MCP server and load its skills. Ask me before you change anything.
```

Every running viewer delivers these instructions at `/connect.md`. The page
behind the **i** in the header shows the sentence with the right address and
a button that copies it. The agent asks whether it should only read or
comment too, and for which projects. It adds the MCP server after your yes.
Then you restart its session once and give it a second sentence, which it
names to you. It loads the skills, opens a page and tells you what it can
read.

When a key is needed, you put it into a variable yourself, as below. It
never belongs in the chat.

# What is needed

Connecting an agent by hand takes four details and one command. Here they
are.


| Detail | Value |
| --- | --- |
| address of the MCP server | `https://<subdomain>.<domain>/mcp` |
| transport | Streamable HTTP without a session; MCP 2026-07-28 and the revisions of 2025 |
| name of the server | `okf-bundle-viewer` |
| signing in | the header `Authorization: Bearer <key>` with the API key of an account with the role **agent**; a browser session is not accepted |

# Reading without a key

When the viewer runs with `OKF_MCP_PUBLIC=true`, an agent may also connect
without the header `Authorization`. It then reads like a guest. It sees
the bundles whose visibility is Everyone and gets the reading tools only,
without the tools for comments. Such requests are limited per address, 30
per minute by default (`OKF_MCP_GUEST_LIMIT`). A key that is sent but
wrong still answers 401 and never falls back to the guest.

```bash
claude mcp add --scope user --transport http okf-bundle-viewer https://<subdomain>.<domain>/mcp
```

# Step by step

1. **The account.** An admin creates an account with the role agent and
   a key on its card ([Accounts and API keys](../admins/accounts-and-keys.md)).
   The key begins with `okfa_` and is shown once.
2. **The variable.** Put the key into the variable
   `OKF_BUNDLE_VIEWER_KEY` of the environment the agent runs in, not
   into a chat or a file that is shared.
3. **The server.** Claude Code, for every project of the user:

   ```bash
   claude mcp add --scope user --transport http okf-bundle-viewer https://<subdomain>.<domain>/mcp --header "Authorization: Bearer $OKF_BUNDLE_VIEWER_KEY"
   ```

   Codex:

   ```bash
   codex mcp add okf-bundle-viewer --url https://<subdomain>.<domain>/mcp --bearer-token-env-var OKF_BUNDLE_VIEWER_KEY
   ```

   Another client: an MCP server of the type Streamable HTTP with the
   address and the header above.
4. **A new session.** A server added just now is often ready only in a
   new session of the agent.
5. **The check.** The tool `list_bundles` names the bundles.

# More addresses for agents

`https://<subdomain>.<domain>/agents.md` tells a connected agent how to work
with the viewer, with every tool and the fixed rules. `/llms.txt` orients a language
model in the viewer, `/install.md` tells it how to install a viewer on the
computer of its user, and `/openapi.json` lists every HTTP route.

# Answers of the server

| Answer | Meaning |
| --- | --- |
| 401 | a wrong key, or no key while `OKF_MCP_PUBLIC` is off |
| 403 | the key belongs to an account with another role |
| 405 | GET or DELETE; the server takes only POST |
| 413 | more than 16 MB in one message |
| 429 | too many requests in a minute, or too many at the same time |
| 503 | the viewer has not read its bundles yet; try again shortly |

Revoking the key, banning the account or changing its role ends the
access at once.
