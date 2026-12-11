---
type: Guide
title: Embeds
description: "How a page takes in the text of another page with a link titled embed, how a reader switches between Resolved and Source, and what an agent gets."
tags: [extensions, embeds, links]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What an embed is

An [embed](../glossary.md#embed) is an ordinary link of OKF whose title
is `embed` and which stands alone in its paragraph.

```markdown
[Risk of scalding from steam](../safety/hazards/risk-of-scalding-from-steam.md "embed")
```

The OKF Viewer sets the text of the linked page in the place of the
link. A [hazard](hazards.md) comes in as its box. Any other text stands
in a frame that names the page it comes from, with its badges. With a
fragment such as `#weekly` the embed takes only that section.

![The procedure Frothing milk in the state Resolved, with the box WARNING Risk of scalding from steam after the list What you need](../images/ext-embed-resolved.png)

# Resolved or Source

A page with embeds has the switch **Embeds** below its title. In the
state **Resolved** the embedded texts stand in their place. In the state
**Source** the links stand as the author wrote them. A hazard that is
no longer embedded then stands before the text, because it still
belongs to the page. The viewer remembers the choice in the browser.

![The same page in the state Source, with the box WARNING before the text and the link Risk of scalding from steam after the list What you need](../images/ext-embed-source.png)

# Limits

The viewer embeds only pages of the same bundle, at most three levels
deep, and never a page into itself. Such a link stays a link, and the
findings of the bundle name it. A text in a frame belongs to the page it
comes from. A comment on it is written there, and the search finds it
there.

# For agents

Over [MCP](../glossary.md#mcp), `read_page` lists the embeds of a page.
With `resolved` it also gives the text with the embedded texts set in.

# While it is off

An embed is the link it is written as, and no page has the switch
**Embeds**.
