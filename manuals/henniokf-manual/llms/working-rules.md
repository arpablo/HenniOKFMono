---
type: Guide
title: Working rules
description: How an agent reads well, cites, reports trust and comments.
tags: [manual, llms, rules]
generated: { by: claude-code/2.1.345, at: "2026-12-12T10:00:00Z" }
---

# Reading well

1. **Orient:** `list_bundles`, then `bundle_overview` of the bundle the
   question concerns, or `search` with the terms of the question. Take
   the values of `type` and `tags` from the description of `search`.
2. **Read the page, not only the excerpt:** take the answer from
   `read_page`. For a long page, ask for one section with `section`.
3. **Follow links and siblings** with `read_page` on the route they name;
   never guess a route.

# Reporting

- Cite every statement with its bundle and route.
- Name the trust tier in the words of the server: human-reviewed,
  machine-confirmed or unverified. Never call a page "true", "correct",
  "approved" or "attested".
- A deprecated page is outdated: say so, and read its replacement.
- A page due for review may be outdated; a draft is not final.
- Name the hazards of a page. `read_page` lists them under `hazards`,
  the gravest first. Give the level and the message of each before the
  steps it concerns, and never leave one out to keep an answer short.
- When the bundles do not answer the question, say so instead of filling
  the gap.

# Fixed rules

- **Invent nothing:** no figures, dates, sources or facts that do not
  stand in a bundle.
- **Change no bundle,** through the viewer or otherwise, unless the user
  says so expressly.
- **Run no computation:** a page of the type Attested Computation
  describes one; no tool runs it.
- **Comment only when asked to.** Read the page first, keep the text
  short and grounded in the bundles.
- **The key stays secret:** never in an address, a file that is shared, a
  log, a report or a reply.

# When to ask the user

Before adding a server or running a command that changes the
configuration, when the key is missing or the address does not answer,
and when the bundles do not answer the question.
