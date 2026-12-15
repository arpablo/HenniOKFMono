---
type: Guide
title: Layouts
description: The four layouts, the editor for a layout of your own, the forms of safety boxes, and the layout a reader chooses for themselves.
tags: [publishing, features, layout, styles]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# The layout for everyone

Under the gear, then **Layout**, an admin chooses the layout that applies
to every page for everyone who has not chosen one for themselves. Until
then the variable `OKF_STYLE` of the installation applies, or OKF.

![The layouts for everyone](../images/layout.png)

| Layout | Look |
| --- | --- |
| OKF | light and technical with one blue accent, in the manner of okf.md, the default |
| Standard | system font without serif, nearly black text, light grey areas, blue links, round corners |
| Elegant | black header, titles in a fine serif, text without serif, a blue accent, square corners. Safety boxes start folded |
| Tide | blue-grey cards with soft shadows, a dark sidebar and an illustrated home page |

A card shows a sample of each layout. A click previews it at once, only
for you, and **Apply for everyone** makes it the layout of the viewer.

# The home page of Tide

Tide gives the start page the form of a dashboard. A dark sidebar
greets a signed-in reader by name and leads to the library, the
favorites, the reading history, the graph, the tags, the types and the
settings. The main area shows the bundle in focus with **Continue
reading** and tiles with the numbers of bundles, pages, tags and types.
The top tags, the pages per bundle and the folders and bundles follow.

![The start page in the layout Tide, for a signed-in reader](../images/tide-home.png)

# A layout of your own

**Customize the layout** opens the editor on the layout that applies.
Every change acts at once on the page and on a preview, and only you see
it until you save. The editor has four areas.

| Area | What you set |
| --- | --- |
| Colours | page ground, calm areas, text, secondary text, accent and accent on hover. The editor shows the contrast and warns below 4.5:1 |
| Header and footer | the colours of the header, the **name in the header** and the **text of the footer** |
| Font and form | the fonts of running text and headings, the weight of headings, font size, line height, corner radius and reading width (narrow, normal, wide) |
| Safety messages | the form of the safety boxes, whether readers may fold them, and the sign in a notice |

![The editor of a layout](../images/style-editor.png)

**Save** writes over a layout of your own. **Save as new layout** keeps
it and asks for a name. A shipped layout can only be saved as a new one.
Layouts of your own can be chosen, changed and deleted later. They lie in
`styles/` of the data directory and are part of the backup.

The name in the header and the text of the footer are where a publisher
puts the name of a project, a company or a team. They are not
translated, so write them in the language of your readers.

# The forms of safety boxes

| Form | Look |
| --- | --- |
| Subtle | the signal word in the colour of its level |
| ISO 3864 | the signal word in a panel on the safety colour, the symbol beside the text |
| ANSI Z535.6 | the signal word in a panel on the safety colour, in the American manner |

The safety colours themselves are fixed. **Collapsible** offers No, Yes
open, and Yes collapsed, and a further switch hides the general safety
alert sign in a notice, which warns of damage to things.

# A layout for oneself

Every signed-in reader may choose another layout for their own browser,
under **Explore**, then **Layout**. A click on a card previews it,
**Use for me** keeps it, and **As for everyone** gives it up again. The
choice is kept in that browser only.

![Choosing a layout for oneself](../images/own-layout.png)

Guests may choose only when you allow it under the gear, then **Guests**.
Only admins make and change layouts.
