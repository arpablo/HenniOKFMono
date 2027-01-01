---
type: Guide
title: Rules for all bundles
description: Choosing the bundle whose rules count for the whole library, leaving bundles out, and seeing every rule the viewer checks.
tags: [rules, findings, quality, settings]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:42:00Z" }
---

# One set of rules for the library

A bundle can say what its pages need, such as a source on every recipe. Such
a rule is a page of the type `OKF-Rule`, and it counts for its own bundle. If
the same rules fit the whole library, share them. Then nobody has to copy
them from bundle to bundle.

[Rules of your own](../writing/findings.md#rules-of-your-own) shows a rule. The
map **Write a Rule** in the bundle **OKF Viewer Developer Handbook** has many more
to copy.

# Choose the shared rules

1. Put the rules for all bundles into one bundle, and add it to the library
   like any other.
2. Open the gear, then the tile **Rules**. It stands in the area Library
   while the extension is on.
3. Choose the bundle under **Rules for all bundles** and save.

![The page Rules with the shared rules and how many pages break each](../images/rules.png)

They count at once. The findings of every bundle now show what the shared
rules miss, marked **Rule for all bundles**, with a link to the page of the
rule. The rules a bundle states for itself still count beside them.

A shared rule never decides whether a bundle conforms with OKF. That holds
for the severity `error` too.

In [the desktop app](../installing/desktop-app.md#rules-for-the-bundle) you
load such a bundle from your computer instead.

# When the rules do not fit a bundle

Open **Leave bundles out** and tick the bundle. Only its own rules count
there.

> [!NOTE]
> Readers who may not see the bundle with the rules do not see its findings
> either. The page warns you when guests are among them. [Who sees
> what](who-sees-what.md) changes that.

# Every rule at a glance

| Part of the page | What stands in it |
| --- | --- |
| Your own rules | every rule of every bundle, where it counts, and how many pages break it now. A click on the number opens the findings |
| Rules that are not applied | rules the viewer cannot read, with the reason. The part is missing when there are none |
| Built into the viewer | the rules of OKF, of the library and of each extension |

The built-in rules cannot be switched off one by one. Those of an extension
count while [the extension](extensions.md) is on.
