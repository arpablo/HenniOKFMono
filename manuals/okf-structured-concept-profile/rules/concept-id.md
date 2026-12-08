---
type: Specification
title: Concept id
description: "The lasting name of a concept: its form, its uniqueness, and what happens on a move, a split or a merge."
tags: [profile, identity, concept-id]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: concept-id
x-scp-revision: 2
---

# Form

The concept id is the value of `x-scp-id`: a string of 1 to 128
characters, lowercase ASCII letters `a` to `z`, digits, and the
separators `-` and `.`, which neither begin nor end it nor stand
twice in a row:

```text
^[a-z0-9]+([.-][a-z0-9]+)*$
```

Examples: `pump-p101`, `glossary.flow-rate`,
`3f9c2a7e-51b4-4c1e-9d0a-2b6f8e4c7d11`.

The id is **opaque**: a consumer MUST NOT read a meaning, a folder or an
order out of it. A producer MAY choose a readable id when the concept
is made, often from its first file name, or a random one such as a
UUID. It has no slash, so it is never mistaken for a path.

# Uniqueness

* Within a bundle, no two concepts of the **same language** have the
  same concept id.
* Concepts of **different languages** with the same concept id are
  translations of one concept (see [Language](language.md)).
* The id is unique only in its bundle. Across bundles a concept is
  named by the bundle and the id together; how a bundle is named is up
  to the consumer, as in OKF. Bundles that are translations of one
  another share their ids (see [Language](language.md)).

# Lasting

* A producer MUST keep the concept id when the file of the concept is
  moved, renamed or reworded.
* A producer MUST NOT give an id to another concept once it was used,
  even after the first concept was deleted.
* The concept id is **optional**. A producer MAY give a concept an id,
  best when the concept is made; a concept without one is known by its
  path, as in plain OKF, and no finding follows.

# Split, merge, retire

The profile reuses the lifecycle of OKF and adds nothing to it:

* **Split**: the parts are new concepts with new ids. The old concept
  stays with `status: deprecated` and `superseded_by` pointing at the
  part that takes its place, or is deleted.
* **Merge**: one of the concepts MAY keep its id; the others stay
  deprecated with `superseded_by` pointing at it, or are deleted.
* **Retire**: `status: deprecated` as in OKF, or delete. The id is not
  used again.

A consumer that kept a record on a concept that is gone finds no page
for its id and SHOULD keep the record, as it would for a deleted path.
