---
type: Guide
title: A page or code
description: The two ways to add a rule, what each can check, where it counts, and which one fits your case.
tags: [rules, findings, overview]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# What a rule does

A rule looks at the pages of a bundle and reports what is wrong with them. Each
report is a **finding**. The findings of a bundle stand on its page **Findings**, in
the output of `check-bundle` and in the answer to an agent. A finding never hides a
page and never stops the viewer.

The rules of OKF are built in. You add a rule when your bundles need more than OKF
asks for.

# The two ways

| | Rule page | Rule in code |
| --- | --- | --- |
| What you write | a page of the type `OKF-Rule` in a bundle | two small TypeScript files in the repository |
| Programming | none | a little TypeScript |
| What it sees | the front matter of a page, its folder, and the types it links to | everything in the bundle, such as headings, text, pictures, and all pages together |
| Where it counts | in its own bundle, or in all bundles when an admin shares it | in every bundle of every viewer that runs your code |
| When it counts | as soon as the viewer has read the bundle | after an update of the viewer |
| Can be left out | yes, an admin can leave single bundles out | no |
| Language of its name | the one you write it in | English and German |
| Decides whether a bundle conforms with OKF | never | only when it is a rule of OKF |

# Which one fits

Begin with a rule page. Most wishes are about a field that is missing, a value that
is not allowed or a link that should be there, and a page can say all of that.

| You want to find | Way |
| --- | --- |
| recipes without a source | page |
| ingredients without a description | page |
| a level that is neither `easy` nor `hard` | page |
| procedures that link to no safety note | page |
| titles that end with a period | code |
| pictures without an alternative text | code |
| procedures without the section Safety | code |
| pages that no other page links to | code |
| two pages with the same title | code |

Choose code when a rule has to look at the text, or at several pages at once. Choose
it too when the rule is right for everybody, not only for your library.

# Go on from here

- [Write a rule page](write-a-rule-page.md) leads to your first rule in five minutes.
- [Write a rule in code](write-a-rule-in-code.md) needs a clone of the repository.
