---
type: Overview
title: Overview of the profile
description: Why the profile exists, what it adds to OKF and what it leaves alone.
tags: [profile, identity, overview]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:45:00Z" }
x-okf-scp:
  id: urn:uuid:1d5e7a40-6c2b-4e8f-a3d9-04b7f6c21e58
  revision: 8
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

All keys lie in one block under the extension key `x-okf-scp`;
`x-okf-scp.id` stands for the key `id` in that block.

| Key | Where | What |
| --- | --- | --- |
| `x-okf-scp.profile` | root `index.md` | the bundle uses the profile, in this version |
| `x-okf-scp.lang` | root `index.md` | the language of the bundle, the default of its pages |
| `x-okf-scp.id` | concept | the concept id, optional: a URN of any namespace, such as `urn:uuid:...`, lasting and unique |
| `x-okf-scp.revision` | concept | the revision number: a whole number from 1, raised when the meaning changes |
| `x-okf-scp.lang` | concept | the language of the page, where it differs from the bundle |
| `x-okf-scp.relations` | concept | classified links to other concepts: `contains`, `supersedes`, `variant-of`, `requires`, `see-also` ([Relations](rules/relations.md)) |
| `x-okf-scp.role` | concept | `map` for a [map](rules/maps.md): a concept that holds the structure of the content. `skill` and `plugin` for [skills and plugins](rules/skills-and-plugins.md): instructions for agents and the pieces that bundle them |

The **identity** of a concept is its concept id, a URN that names it
in every bundle. Its **position** is its bundle and its path. The profile keeps the two apart: the position
may change at any time, the identity never.

The rules are on the pages of [Rules](rules/index.md).

# Design principles

1. **Valid OKF first.** One extension key, `x-okf-scp`, named
   `x-<producer>-<name>` as OKF asks, with a block of the keys of the
   profile. No new
   file, no new syntax in the body, no change of the meaning of an OKF
   key.
2. **Reuse OKF where it has an answer.** A concept that is split, merged
   or retired uses `status: deprecated` and `superseded_by` of OKF.
   Timestamps, provenance and trust stay as OKF defines them.
3. **Never reject.** As in OKF, a consumer that knows the profile shows
   every bundle; whatever does not follow the profile becomes a finding,
   and the page falls back to being known by its path.
4. **Small.** Five keys per page, all optional, and two at the root. What is not needed
   to tell identity, change and language apart is left out of version
   0.1.

# Where the name comes from

The profile structures **concepts**, the unit of OKF, which is why it is
called the *Structured Concept Profile*.
