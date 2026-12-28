---
type: Guide
title: Compared with Obsidian
description: "What the OKF Viewer offers a publisher of OKF bundles that Obsidian and Obsidian Publish do not, where Obsidian is the better choice, and how both fit together."
tags: [comparison, obsidian, publishing]
sources:
  - id: obsidian-pricing
    title: Obsidian, Pricing
    resource: https://obsidian.md/pricing
  - id: obsidian-publish
    title: Obsidian, Obsidian Publish
    resource: https://obsidian.md/publish
  - id: obsidian-publish-security
    title: Obsidian Help, Security and privacy of Obsidian Publish
    resource: https://obsidian.md/help/Obsidian+Publish/Security+and+privacy
  - id: obsidian-license
    title: Obsidian, License overview
    resource: https://obsidian.md/license
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Two tools, two jobs

Many people who write OKF bundles write them in Obsidian, and so did I. So
the fair question is what the viewer adds, and where Obsidian is simply the
better choice.

# Two different tools

An OKF bundle is a folder of Markdown files with YAML front matter.
[Obsidian](https://obsidian.md) opens such a folder as a vault, so many
authors already use it to write and read bundles. The question for a
publisher is what readers get when the bundle leaves the author's
computer.

**Obsidian** is an editor for notes on your own device. The app is free
for any use, and the company keeps the rights to its code.[^obsidian-license]
To put notes on the web, it offers **Obsidian Publish**, a hosted
service at 8 US dollars per site and month, billed yearly, or 10 billed
monthly.[^obsidian-pricing] The sites lie on the servers of Obsidian.[^obsidian-publish-security]

The **OKF Viewer** is a web application that you run yourself. It
writes nothing and is built to show OKF bundles to others. Its code is
open under the Apache License 2.0.

The facts about Obsidian on this page come from its own pages as of
December 2026. Prices and features change, so check them there.

# What the viewer adds for OKF bundles

| Topic | OKF Viewer | Obsidian and Obsidian Publish |
| --- | --- | --- |
| Meaning of the front matter | computes trust tiers from `generated` and `verified`, and shows Draft, Deprecated with successor, and Due for review | shows front matter as properties, fields with values. OKF gives them no special meaning there |
| Conformance | checks every bundle against OKF 0.3 and lists findings by file and line | does not know OKF |
| Several bundles | one library of many bundles from many sources, in folders, with a search across all or some | each Publish site is billed on its own[^obsidian-pricing] |
| Search | filters by type, status, trust and review, and "Current only" | full text search on Publish sites[^obsidian-pricing] |
| Feedback | comments on a paragraph, a table or the whole page, replies, archive, and ratings | the pages of Publish name no comments[^obsidian-publish] |
| Accounts | roles user, admin and agent, sign-up with e-mail and approval, passkeys | site passwords shared by all visitors, no single accounts, no protection of single notes[^obsidian-publish-security] |
| Language models | an MCP server with trust, findings and comments, and `/llms.txt`, `/agents.md`, `/openapi.json` | the pages of Obsidian and Publish name no interface for language models[^obsidian-pricing][^obsidian-publish] |
| Skills | pages of the type `OKF-Skill` become plugins for Claude Code and Codex | no counterpart |
| Extensions | maps, hazards as safety boxes, embeds, and concept ids with translations and revisions across bundles | no counterpart for these OKF conventions |
| Source of truth | reads Git repositories and follows every push within a minute | publishes what the author selects in the app |
| Hosting | on your own server, with your data directory and backup | on the servers of Obsidian, with no own hosting |
| Cost | free, plus your server | Publish per site and month[^obsidian-pricing] |

# Where Obsidian is the better choice

- **Writing.** The viewer only shows. Obsidian is a full editor with
  live preview, a graph and many community plugins. Most authors will
  keep writing in an editor such as Obsidian.
- **No server.** Publish is hosted by Obsidian. You run no server and
  install no updates, and a domain of your own is optional.[^obsidian-publish]
- **Closed reading.** Publish protects a whole site with
  passwords.[^obsidian-publish-security] The OKF Viewer has no site password. It
  hides a bundle from guests, or from everyone but the admins, with its
  visibility level.
- **Reading comfort.** Publish offers hover previews of links, stacked
  pages, analytics and themes with your own CSS and
  JavaScript.[^obsidian-publish] The viewer ships four layouts and an
  editor for your own, without code.

# Both together

Nothing forces a choice. You can write in Obsidian and let the viewer show the
result. Either the vault already is a bundle, with Markdown links and an
`index.md` in every folder, or a [converter](obsidian-vaults.md) makes one from
it. The bundle **OKF Viewer Documentation** has the steps on its page "Writing
in Obsidian".

[^obsidian-license]: [Obsidian, License overview](https://obsidian.md/license)
[^obsidian-pricing]: [Obsidian, Pricing](https://obsidian.md/pricing)
[^obsidian-publish]: [Obsidian, Obsidian Publish](https://obsidian.md/publish)
[^obsidian-publish-security]: [Obsidian Help, Security and privacy of Obsidian Publish](https://obsidian.md/help/Obsidian+Publish/Security+and+privacy)
