---
type: Guide
title: What is SCP?
description: Why a page can have a number that stays, and when you can do without it.
tags: [scp, beginners]
generated: { by: claude-code/2.1.358, at: "2027-01-01T12:30:00Z" }
---

# A number that stays

A library gives every book a number. The book can move to another shelf, and the
number still finds it.

In OKF a page is known by its place, the folder and the name of its file. Move
the page, and a comment or a bookmark that belongs to it can get lost.

The **Structured Concept Profile**, SCP for short, gives a page a number that
stays.

![The same page lies first in the folder Kitchen and later in the folder Machines. Its place has changed, its number has not.](images/scp-number.png)

The number in the picture is short so that it is easy to read. Real ones are
much longer, so that two pages never get the same one by accident.

# What SCP adds to the label

- **A number of its own.** It stays when the page moves or gets a new name.
- **A counter.** It goes up when the meaning of the page changes. Whoever read
  an earlier state can see that there is a newer one.
- **The language.** An English and a German page with the same number say the
  same thing. When only one of them has been updated, the viewer can tell you
  that the other is out of date.
- **Relations.** A page can say that it replaces another one, or that you need
  another one first.

# Do you need it?

Often you do not. A small bundle in one language works well without SCP.

It helps when pages move around, when a text exists in several languages, or
when people and programs refer to the same page over a long time.

SCP is an addition to OKF and no part of it. A bundle that uses SCP is still an
ordinary OKF bundle that every reader of OKF can open. The profile is a draft
and may still change.

# See it for yourself

The [manuals of the coffee machine Fina](https://okfviewer.henrietteeinstein.cloud/bundles/fina-scp-combined) use SCP. They
describe two machines, in English and in German.

# Read on

- [Concepts with an id](https://okfviewer.henrietteeinstein.cloud/bundles/okf-viewer-documentation/read/reading/concepts) shows what you see of SCP in the viewer.
- [OKF Structured Concept Profile](https://okfviewer.henrietteeinstein.cloud/bundles/okf-structured-concept-profile) holds the exact rules.
