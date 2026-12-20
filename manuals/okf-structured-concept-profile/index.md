---
okf_version: "0.3"
title: OKF Structured Concept Profile
description: "Draft 0.2 of a profile on top of OKF v0.3: a concept gets a lasting id, a revision number and a language, so that its identity is told apart from its position in the bundle. Every key lies under the extension key x-okf-scp, so a bundle that uses the profile stays valid OKF."
license: Apache-2.0
x-okf-scp:
  profile: "0.2"
  lang: en
---

# OKF Structured Concept Profile

![A steel card holder on a walnut base with index cards under numbered steel tabs, one card pulled up, a number stamp in front](images/photo-index-cards.jpg)

**Status: draft 0.2, not yet confirmed.** This bundle specifies the
*OKF Structured Concept Profile* (SCP): a small set of front matter keys
that a bundle in the [Open Knowledge Format](https://okf.md) may use to
give each concept

* a **concept id** that stays when the page is moved or renamed,
* a **revision number** that counts the changes of its meaning, and
* a **language**, so that translations of one concept can be told apart
  and related.

Every key of the profile lies in one block, a YAML mapping, under the extension key
`x-okf-scp`. OKF v0.3 lets a producer add extension keys at any level and forbids a consumer to reject
them, so a bundle that uses the profile is an ordinary OKF bundle for
every reader, and a reader that knows the profile gets more out of it.

This bundle uses the profile itself: its root declares it, and every page
carries a concept id and a revision.

`x-okf-scp.id` stands for the key `id` in the block `x-okf-scp`, and so on.

Draft 0.1 also marked maps, skills and plugins, with a key `role`. Draft 0.2 leaves them to the `type` of a page (`OKF-Map`, `OKF-Skill`, `OKF-Plugin`), which needs no profile. The bundle "Extension types of the OKF Viewer" describes these types.

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be read
as in RFC 2119.

# Pages

* [Overview](overview.md) - Why the profile exists, what it adds to OKF and what it leaves alone.
* [Examples](examples.md) - Front matter of a bundle and of pages that use the profile, with a move, a revision and a translation.
* [Open questions](open-questions.md) - What this draft only guesses and what still has to be decided.

# Folders

* [Rules](rules/index.md) - The keys of the profile and the rules for producers and consumers.
