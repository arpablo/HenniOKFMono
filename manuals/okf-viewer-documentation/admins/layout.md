---
type: Guide
title: Layout and style
description: Choosing the style variant for everyone, and making one of your own.
tags: [admins, layout, style, editor]
generated: { by: claude-code/2.1.358, at: "2026-12-27T10:00:00Z" }
---

# The look of your library

The viewer ships four looks. OKF is calm and technical. Playground is
modern and playful, with illustrations of its own. Rhino is warm and
theatrical, with a painted hippo in a top hat. Cortex looks like a model
on a pedestal, with a brain in cream and coral. If your library should
look like your organisation, make a variant of your own in the editor,
with your colours, fonts and name.

# Choosing a variant

The gear, then **Layout**: the variant chosen here applies to every
page, for everyone.

![The layout selector](../images/layout.png)

| Variant | Look |
| --- | --- |
| OKF | light and technical with one blue accent, in the manner of okf.md; the default |
| Playground | modern and playful, round cards that lift, warm accents beside the blue and illustrations of its own |
| Rhino | parchment and rust, titles in a serif, dark heads and a painted hippo in a top hat |
| Cortex | warm cream, slate and coral, tiles on stepped bases, fine lines that end in nodes and a brain on a pedestal |

The viewer ships these four variants. Every other variant is one of your
own, made in the editor below. Pictures of your own and changed forms need
a layout in the code of the viewer. The bundle Enhance OKF Viewer shows step
by step how to make one, by hand or with AI.

Playground keeps the pages of OKF and changes how they look. The heads of
the start page, of a folder and of a bundle become round cards. The start
page shows an illustration of folders and books in place of the photo, a
folder page an illustration of a folder. A tile lifts and tilts a little
under the pointer. An empty folder, a page that does not exist, a search
without hits and the sign in each show an illustration of their own. A
folder tile still shows the image set for the folder, else the folder
photo. A browser that asks for less motion gets the variant without its
movements.

Rhino gives the start page, a folder and a bundle a dark head. The hippo
stands in a library on the start page and reads a folder on a folder page.
It also appears on the welcome page, on the tiles of the settings, at the
sign in, in an empty folder, on a page that does not exist and on a search
without hits. A
folder without an image of its own shows the hippo behind a large folder, and
a bundle without a cover shows it with a bundle of pages in its arms. The
image set for a folder and the cover of a bundle still come first.

Cortex shows a model of a brain between two panels and books at the right of
the start page. The tiles stand on a base with a slate edge and rise a little
under the pointer. Every place has a picture in the same style, also the tile
of a folder without an image of its own and of a bundle without a cover. A
browser that asks for less motion gets the variant without its movements.

The pages for signing in, signing up and a forgotten password show a
picture from edge to edge with the form as a card in front of it. OKF
shows a steel cabinet with a key in its door, Playground an open door,
Rhino the hippo with a brass key and Cortex the brain on its pedestal. A variant of your own shows the picture
of the variant it is based on.

Until a variant is chosen, `OKF_STYLE` of the installation applies, such as `OKF_STYLE=playful`
for Playground, `OKF_STYLE=rhino` for Rhino or `OKF_STYLE=cortex` for Cortex.

Every user may choose a variant of yours for themselves
([Your own layout](../users/layout.md)). It then applies only in their
browser. Only you change the variants. Whether guests may choose too,
you decide on the settings page [Who sees what](who-sees-what.md).

You may have a choice of your own too. It wins in your browser over the
variant for everyone, and the page Layout names it. **Apply for
everyone** removes it, so that you see the variant you chose.

# A variant of your own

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
