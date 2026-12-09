---
type: Specification
title: Concept id
description: "The lasting name of a concept, a URN of any namespace: its form, its uniqueness, and what happens on a move, a split or a merge."
tags: [profile, identity, concept-id, urn]
generated: { by: claude-code/2.1.339, at: "2026-12-09T11:45:00Z" }
x-okf-scp:
  id: urn:uuid:8b0c6f1e-2d4a-4f3b-9a51-6e7d2c9f0a13
  revision: 6
---

# Form

The concept id is the value of `x-okf-scp.id`: a **URN** as RFC 8141
defines it, `urn:<NID>:<NSS>`, written as a string.

* Any namespace is allowed. A producer that has names of its own, such
  as a registered namespace of its organisation or a scheme of article
  or document numbers, MAY use them.
* A producer that has none MAY use the namespace `uuid` (RFC 9562),
  with a random UUID of version 4 or a time-ordered one of version 7,
  written in lowercase:

  ```text
  urn:uuid:3f9c2a7e-51b4-4c1e-9d0a-2b6f8e4c7d11
  ```
* The id carries no r-, q- or f-component of RFC 8141: no `?+`, no
  `?=` and no `#`.

The id is **opaque**: a consumer MUST NOT read a meaning, a folder or an
order out of it.

# Equal ids

Two ids are equal when they are equivalent under RFC 8141: the prefix
`urn:` and the namespace are compared without regard to case, and
percent-encoded characters with their hex digits in either case; the
rest is compared exactly. In the namespace `uuid` the UUID is compared
without regard to case as well, as RFC 9562 says of UUIDs.

# Uniqueness

A URN names one thing everywhere, so the concept id is unique not only
in its bundle but across bundles:

* Within a bundle, no two concepts of the **same language** have the
  same concept id.
* Concepts of **different languages** with the same concept id are
  translations of one concept, in one bundle or in several (see
  [Language](language.md)).
* Concepts of the **same language** with the same id in **different
  bundles** are copies of one concept, such as two versions of a
  bundle, or the pages that the manuals of two variants of a product
  share; their revisions tell which is newer.
* Copies with the **same revision** MUST have the same text, but for
  `generated` and the block `x-okf-scp`. A page whose text differs in
  another bundle, if only in a name, is another concept: it gets an id
  of its own and MAY name the first with the relation `variant-of`
  (see [Relations](relations.md)).

# Lasting

* The concept id is **optional**. A producer MAY give a concept an id,
  best when the concept is made; a concept without one is known by its
  path, as in plain OKF, and no finding follows.
* A producer MUST keep the concept id when the file of the concept is
  moved, renamed or reworded, and when the concept is copied into
  another bundle.
* A producer MUST NOT give an id to another concept once it was used,
  even after the first concept was deleted.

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
