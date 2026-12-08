---
type: Specification
title: Revision number
description: A whole number that counts the changes of the meaning of a concept.
tags: [profile, revision, change]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: urn:uuid:9f3a7c25-4b1e-4d08-a6f7-2c58e0b9d1a4
x-scp-revision: 2
---

# Form

The revision number is the value of `x-scp-revision`: a whole number
of 1 or more, written as a YAML integer (`x-scp-revision: 3`). A
consumer SHOULD also accept the same number as a string
(`x-scp-revision: "3"`).

When the key is absent, the concept has no stated revision. A consumer
treats it as revision 1 when it compares.

# When it is raised

* A producer MUST raise the revision by at least 1 when the **meaning**
  of the concept changes: a statement is added, removed or corrected, a
  new variant of the concept is added or one is dropped, a definition,
  a value, a rule or an example changes.
* A producer MUST NOT raise it for a change that leaves the meaning as
  it is: spelling, formatting, a moved paragraph, a new link, a change
  of the front matter that does not touch the meaning.
* A producer MUST NOT lower it, and MUST NOT reset it when the concept
  moves.

Whether a change touches the meaning is the judgement of the author,
as a version number of software is. The revision counts changes of
meaning only, so that it stays a signal a reader can trust.

# What it is for

* A record about a concept, a comment or a rating, can note the
  revision it was made on. A consumer can then show "written on
  revision 2, the page is now at revision 4".
* A copy of a bundle, a cache or an agent's memory can tell whether a
  concept has changed without comparing the text.
* Translations show whether they follow the newest revision of their
  concept (see [Language](language.md)).

# Relation to OKF

The revision does not replace the timestamps or the `log.md` of OKF:
they say **when** something changed and **what**, the revision says
**how often the meaning** changed. A producer MAY name the revision in
the entry of the log, such as "revision 4: the limit is now 6 bar".
