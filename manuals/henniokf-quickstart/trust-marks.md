---
type: Guide
title: Can I trust this page?
description: The badges of trust and the marks of a page's life - draft, deprecated, due for review - in plain words.
tags: [quickstart, trust, lifecycle, beginners]
generated: { by: claude-code/2.1.337, at: "2026-12-08T06:20:00Z" }
---

# Two questions about every page

1. **Who checked it?** That is the **trust** of a page.
2. **Is it still current?** That is its **lifecycle**.

The label of a page can answer both, and the viewer turns the answers
into badges below the title.

# The three badges of trust

| Badge | In plain words |
| --- | --- |
| **Human-reviewed** | a person checked the page after its last change |
| **Machine-confirmed** | a program or an automatic check confirmed it, but no person |
| **Unverified** | nobody checked it since it last changed |

![The title of a page with its type, keywords, date and badge](images/badges.png)

Click the badge, and the viewer shows who wrote the page and who checked
it, and when.

> [!IMPORTANT]
> "checked" always means "checked **after the last
> change**". If someone edits a reviewed page, it becomes unverified
> until someone checks it again. That is on purpose.

> [!WARNING]
> A badge is advice, not a guarantee. A human-reviewed page
> can still be wrong; an unverified page can be perfectly right. The
> badge tells you how careful to be.

Not every bundle uses these labels. Then no badge appears at all.

# The marks of a page's life

| Mark | In plain words |
| --- | --- |
| **Draft** | not finished; read it, but do not rely on it |
| **Deprecated** | outdated, kept only so that old links still work; a banner leads to the replacement if there is one |
| **Due for review** | the date by which someone should look at the page again has passed; it does not mean the page is wrong |

![A deprecated page with the banner that leads to its replacement](images/deprecated-page.png)

> [!TIP]
> In the search, the switch "Current only" leaves deprecated
> pages out and shows their replacements instead.

# Where the marks come from

From the label of the page. For example:

```yaml
generated: { by: "human:anna", at: "2026-11-02T10:00:00Z" }
verified: { by: "human:ben", at: "2026-11-05T09:00:00Z" }
status: stable
stale_after: "2027-05-01"
```

Anna wrote it, Ben checked it three days later, it is finished
(`stable`), and it should be looked at again by May 2027. The viewer
reads that and shows **Human-reviewed**.

> [!IMPORTANT]
> The little word before the colon matters. `human:ben`
> says "a person called Ben". A checker written as `process:spellcheck`
> or `team:support` is not a single person, so the page counts as
> **Machine-confirmed**.

# Next

[Installing it](installing.md).
