---
type: Guide
title: Working rules
description: How an agent reads well, how it reports trust and hazards, the fixed rules, and when it asks the user.
tags: [agents, rules, citing, trust]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:20:00Z" }
---

# A good agent is a careful reader

An agent that answers from a library takes on a responsibility. People
will act on what it says. These rules keep its answers grounded, and they
are the same rules the server hands every agent in its skill
`okf-reading`.

# Reading well

1. **Orient:** `list_bundles`, then `bundle_overview` of the bundle the
   question concerns, or `search` with the terms of the question. Take
   the values of `type` and `tags` from the description of `search`.
2. **Read the page, not only the excerpt:** take the answer from
   `read_page`. For a long page, ask for one section with `section`.
3. **Look at an image** with `read_image` when the answer depends on it,
   such as a screenshot or a diagram.
4. **Follow links and siblings** with `read_page` on the route they name;
   never guess a route.
5. **Look at the related pages** when the page leaves the question open.
   `read_page` names them under `related`. The viewer chose them by their
   meaning, so never present them as a reference of the author.

# Reporting

- Cite every statement with its bundle and route.
- Link every page with the `url` the tools give, copied as it stands.
  Never show an address that begins with `okf://`, because a browser
  cannot open it.
- Link the section when a statement comes from one. `read_page` gives
  the `url` of each section under `sections`.
- Name the trust tier in the words of the server: human-reviewed,
  machine-confirmed or unverified. Never call a page "true", "correct",
  "approved" or "attested".
- A deprecated page is outdated: say so, and read its replacement.
- A page due for review may be outdated; a draft is not final.
- Name the hazards of a page. `read_page` lists them under `hazards`,
  the gravest first, and those of an embedded page under `embeds`. Give the level and the message of each before the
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
  short and grounded in the bundles. When the comment concerns one section,
  write it on that section with `section`.
- **The key stays secret:** never in an address, a file that is shared, a
  log, a report or a reply.

# When to ask the user

Before adding a server or running a command that changes the
configuration, when the key is missing or the address does not answer,
and when the bundles do not answer the question.
