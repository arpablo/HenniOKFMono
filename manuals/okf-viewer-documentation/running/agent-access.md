---
type: Guide
title: Access for agents
description: Giving an AI agent an account and an API key, or letting agents read without one.
tags: [agents, api-key, mcp, access]
generated: { by: claude-code/2.1.358, at: "2026-12-30T12:25:00Z" }
---

# What an agent can do

An AI agent such as Claude Code or Codex reads the bundles over MCP, with the
same trust marks and lifecycle that people see. With a key of its own it also
writes and answers comments. It never changes a bundle.

# An account and a key

1. Create an account with the role **agent** under **Users**
   ([Accounts](accounts.md)).
2. Click the account to open it, enter a label such as "Claude Code" and press
   **Create key**.
3. The key, starting with `okfa_`, is shown **only now**. Copy it and hand it
   to the person who connects the agent
   ([Connecting an agent](../agents/connecting.md)).

![A new key, shown once (covered here)](../images/api-key.png)

**Revoke** ends a key at once. Banning the account or changing its role does
the same. The viewer keeps only a hash of the key and its first characters, so
nobody can read it again.

> [!WARNING]
> A key is a password. Never send it in a chat, an e-mail or a ticket that
> others read, and never put it into an address.

# Reading without a key

With `OKF_MCP_PUBLIC=true` an agent may also connect without a key. It then
reads like a guest. It sees the bundles whose level is Everyone and gets no
tools for comments. A key that is sent but wrong is still refused.

# Limits

An agent with a key may send 120 requests per minute (`OKF_MCP_LIMIT`).
Without a key it is 30 per minute and address (`OKF_MCP_GUEST_LIMIT`).
