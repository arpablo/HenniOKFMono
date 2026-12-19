---
type: Guide
title: Embeds
description: How a page takes in the text of another page of its bundle, so that a text is written once and shown wherever it is needed.
tags: [embeds, extensions, reuse]
generated: { by: claude-code/2.1.353, at: "2026-12-19T15:00:00Z" }
---

# One text, many places

An [embed](../glossary.md#embed) sets the text of another page of the
same bundle in the place of a link. In the file it is a Markdown link with
the title `embed` that stands alone in its paragraph.

```markdown
[Irritation from descaler](../safety/hazards/irritation-from-descaler.md "embed")
```

Any other tool shows the link. The OKF Viewer shows the text in a frame
whose first line names the page it comes from, with its badges. An
embedded hazard shows as its box.

# Resolved or Source

A page with embeds has the switch **Embeds** below its title. Resolved
shows the texts in their place, Source the links as the author wrote
them. The viewer remembers the choice in the browser.

A text in a frame belongs to the page it comes from. A comment on it is
written there, and the search finds it there. **Linked from** in **Page
details** lists the pages that embed a page.

# Limits

The viewer sets in only pages of the same bundle, at most three levels
deep, and never a page into itself. Anything else stays a link, and the
findings of the bundle name it.

Back to [part 5](../beyond-plain-okf.md).
