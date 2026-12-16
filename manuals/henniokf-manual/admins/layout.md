---
type: Guide
title: Layout
description: Choosing the style variant for everyone, and making one of your own.
tags: [manual, admins, layout, styles]
generated: { by: claude-code/2.1.347, at: "2026-12-16T15:05:00Z" }
---

# Choosing a variant

The gear, then **Layout**: the variant chosen here applies to every
page, for everyone.

![The layout selector](../images/layout.png)

| Variant | Look |
| --- | --- |
| OKF | light and technical with one blue accent, in the manner of okf.md; the default |
| Standard | system font without serif, nearly black text, light grey areas, blue links, round corners |
| Elegant | black header, titles in a fine serif, text without serif, a blue accent, square corners |
| Prism | blue and violet layers, a sans serif title and a directory in two columns |
| Carbon | a graphite search panel, cyan waves and a numbered list |
| Salvia | a mint green search area and a gallery of covers |

Until a variant is chosen, `OKF_STYLE` of the installation applies.

Every user may choose another of these variants for themselves
([Your own layout](../users/layout.md)). It then applies only in their
browser. Only you change the variants. Whether guests may choose too,
you decide on the settings page [Guests](guests.md).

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
the safety alert sign in a notice, which warns of damage to things. The
variant Elegant folds safety messages from the start.

The editor has two ways to keep the result. **Save** writes over the
variant of your own that you are changing. **Save as new layout** keeps
it and asks for a name for a new one. A shipped variant has only **Save
as new layout**. Choose a variant of your own, change or delete it
later. Custom variants lie in
`styles/` of the data directory and are part of the backup.
