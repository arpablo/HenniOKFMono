---
type: Guide
title: Style variants
description: How the admin chooses one look for every page and everyone - OKF, Standard or Elegant - and makes a variant of their own in the editor.
tags: [styles, layout, fonts]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:15:00Z" }
---

# One look for everyone

Under **Layout** in the settings, the admin chooses the
[style variant](../glossary.md#style-variant) that applies to every page,
for everyone: the header, the pages, the search and the settings.

| Variant | Look |
| --- | --- |
| OKF | light and technical with one blue accent, in the manner of okf.md; the default |
| Standard | system font without serif, nearly black text, light grey areas, blue links, round corners |
| Elegant | black header, titles in a fine serif, text without serif, a blue accent, square corners |

![The page Layout with the three variants OKF, Standard and Elegant, each with a small preview of a page, and the button Customize the layout](../images/layout.png)

Until the admin chooses, the variant named in the settings of the
installation applies.

# A variant of your own

**Customize the layout** opens the editor. It starts from the variant
that applies and changes the colours, the name in the header, the text
of the footer, the fonts, the sizes, the corners and the reading width,
with a preview. Save the result under a name, choose it, and change or
delete it later.

The fonts Inter, Space Grotesk and JetBrains Mono come with the OKF Viewer as
files, and the instance serves them itself. Custom variants lie in
the data directory and are part of the backup.

# What a variant does not change

A variant changes how the OKF Viewer looks, never what a bundle says. The
text of a page, its trust badge and its notices are the same in every
variant; only colours, fonts and forms differ.

Back to the [article](../article.md).
