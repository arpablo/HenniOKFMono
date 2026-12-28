---
type: Guide
title: A layout of your own
description: Making a layout with your colours, fonts and name in the editor, without code.
tags: [layout, style, editor]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# The editor

The editor makes a variant of your own from any shipped layout: the
colours, the name in the header, the text of the footer, the fonts, the
sizes, the corners, the reading width and the form of the safety
messages, with a preview. A safety message is subtle, with its level as
the left edge, or it follows ISO 3864 or ANSI Z535.6, with the signal
word in a panel on the safety colour of its level. The safety colours
themselves are fixed. The tab **Safety messages** also lets readers
fold a safety message, open or collapsed when the page loads, and hides
the safety alert sign in a notice, which warns of damage to things.

The tab **Badges and buttons** sets the form of the badges, a pill,
rounded or square. The tags of a page and the chips of the filters take
the same form. A badge of trust or status is soft, with a light ground
and the text in its colour, solid, with its colour as the ground, or only
a frame. Its text can stand in capitals. The same tab sets the colours of
human-reviewed, machine-confirmed, unverified and the status of a page,
each with its contrast on the page ground. Machine-confirmed follows the
accent until it has a colour of its own. Buttons follow the corner radius,
or become a pill or square. In Playground and Rhino they are a pill unless you
choose otherwise. The colour of lines and frames stands with the areas on
the tab **Colours**.

The editor has two ways to keep the result. **Save** writes over the
variant of your own that you are changing. **Save as new layout** keeps
it and asks for a name for a new one. A shipped variant has only **Save
as new layout**. Choose a variant of your own, change or delete it
later. Custom variants lie in
`styles/` of the data directory and are part of the backup.

# Pictures and forms of your own

The editor changes no pictures and adds no new forms. Those need a layout in
the code of the viewer. The map "Make a Layout" of the **OKF Viewer
Developer Handbook** shows step by step how to make one, by hand or with AI.
