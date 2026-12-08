---
type: Overview
title: Overview of the profile
description: Why the profile exists, what it adds to OKF and what it leaves alone.
tags: [profile, identity, overview]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: overview
x-scp-revision: 2
---

# The problem: a page is known by its place

In OKF a concept is a Markdown file, and the only name it has is its
path in the bundle. Whoever keeps something about a page outside the
bundle, a comment, a rating, a bookmark, a link from another bundle or
an agent's note, has to hang it on that path. When the page moves to
another folder or its file is renamed, the path is new and what hung on
it is lost or points at another page.

Three further questions cannot be answered from OKF alone:

* **Has the meaning changed?** OKF has timestamps and the log, but no
  count of the changes, so a reader cannot say "this comment was written
  on an earlier state of the page".
* **In which language is the page?** OKF has no key for it.
* **Which pages are one concept in several languages?** Two files of a
  bundle are always two concepts.

# What the profile adds

| Key | Where | What |
| --- | --- | --- |
| `x-scp-profile` | root `index.md` | the bundle uses the profile, in this version |
| `x-scp-lang` | root `index.md` | the language of the bundle, the default of its pages |
| `x-scp-bundle-id` | root `index.md` | optional: the same in every language version of a bundle |
| `x-scp-id` | concept | the concept id, optional: lasting, unique in the bundle per language |
| `x-scp-revision` | concept | the revision number: a whole number from 1, raised when the meaning changes |
| `x-scp-lang` | concept | the language of the page, where it differs from the bundle |

The **identity** of a concept is its bundle and its concept id. Its
**position** is its path. The profile keeps the two apart: the position
may change at any time, the identity never.

The rules are on the pages of [Rules](rules/index.md).

# Design principles

1. **Valid OKF first.** Only extension keys, named
   `x-<producer>-<name>` with the producer `scp`, as OKF asks. No new
   file, no new syntax in the body, no change of the meaning of an OKF
   key.
2. **Reuse OKF where it has an answer.** A concept that is split, merged
   or retired uses `status: deprecated` and `superseded_by` of OKF.
   Timestamps, provenance and trust stay as OKF defines them.
3. **Never reject.** As in OKF, a consumer that knows the profile shows
   every bundle; whatever does not follow the profile becomes a finding,
   and the page falls back to being known by its path.
4. **Small.** Three keys per page, all optional, and three at the root. What is not needed
   to tell identity, change and language apart is left out of version
   0.1.

# Where the name comes from

The profile structures **concepts**, the unit of OKF, which is why it is
called the *Structured Concept Profile*.
