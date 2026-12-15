---
type: Guide
title: Embeds
description: A text written once and set into other pages, the switch between Resolved and Source, and the limits of an embed.
tags: [publishing, features, embeds, extensions]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What an embed is for

Some texts belong in several places: a safety note in every step that
needs it, a definition in several chapters, a common introduction. An
**embed** lets you write such a text once, as its own page, and set it
into other pages. A change to the original shows everywhere at once.

# Writing an embed

An embed is an ordinary Markdown link whose title is `embed`, standing
alone in its paragraph.

```markdown
Let the machine cool down before you open the flap.

[Hot surface](../safety/hazards/hot-surface.md "embed")

1. Empty the drip tray.

   [Weekly care](cleaning.md#weekly "embed")
```

- The link may point to a section of a page with an anchor. Then only
  that section is set in.
- The paragraph may stand in a list item, as in the example.
- A reader that does not know embeds shows the link, so the bundle stays
  plain OKF.

The bundle **Extension types of the OKF Viewer**, page "Embeds", is the
full specification.

# What readers see

The embedded text stands where its link stands, in a frame.

- The first line says "Embedded from" and names the original, as a link.
- Behind it stand the badges of the original, such as Draft, its
  revision in a bundle with concept ids, and the number of its open
  comments.
- An embedded hazard stands as its box.

![A page with an embedded text](../images/embed-resolved.png)

A page with embeds has the switch **Embeds** in its row of actions.

| State | What the reader sees |
| --- | --- |
| Resolved | the embedded texts in their place, the default |
| Source | the links as you wrote them |

The browser remembers the choice for every page.

# What stays with the original

A text in a frame belongs to its original. A comment on it is written
there, and the search finds it there. The panel of the original lists
under "Linked from", in the group "Embed it", every page that embeds it.

Agents get the embeds of a page from `read_page` of the MCP server, and
with `resolved: true` the body with the texts set in.

# Limits

- Only pages of the same bundle are set in.
- Embeds nest at most three levels deep.
- A page never embeds itself, also not through others.

A link that breaks a limit stays a link, and the findings of the bundle
name it: `embed-inline` for a link that does not stand alone,
`embed-target`, `embed-section`, `embed-cycle` and `embed-depth`. Under
the gear, then **Extensions**, embeds can be switched off. Then each is
the link it is written as.
