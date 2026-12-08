---
type: Note
title: Open questions
description: What this draft only guesses and what still has to be decided.
tags: [profile, draft, questions]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:40:00Z" }
x-okf-scp:
  id: urn:uuid:c7e14b92-3f08-4a6d-b5e2-9d01f8a3c476
  revision: 5
---

# Decided

* **The name** is *OKF Structured Concept Profile*.
* **One map**: every key of the profile lies in a map under the
  extension key `x-okf-scp`, not as flat keys, named
  `x-<producer>-<name>` as OKF asks.
* **The concept id is optional**: a concept may have none, and a
  missing id is no finding.
* **The concept id is a URN** of any namespace, not necessarily
  `urn:uuid:`, so it names the concept across bundles.
* **Translations** are possible in the same bundle and in parallel
  bundles, one per language.
* **The revision** is raised for changes of meaning only, such as a new
  variant of the concept.

# Guessed in this draft, to be confirmed

1. **The keys in the map**: `profile`, `id`, `revision`, `lang`; no
   other key of a producer in the map (`scp-key-unknown`).
2. **Absent keys**: the revision MAY be absent and counts as 1; the
   language comes from the root when the page names none.
3. **The URN** of the id: `uuid` offered where a producer has no
   namespace of its own, lowercase, without r-, q- and f-components; equal by RFC 8141.
4. **Translations** share the revision number, and a lower revision
   among translations means "outdated". Parallel bundles need no key of
   their own: the URN relates their concepts.
5. **Split, merge and retire** use `status: deprecated` and
   `superseded_by` of OKF, with no key of the profile.
6. **The finding codes** `scp-...` and their severities.

# Open

* Should the profile name the **original language** of a concept, for
  example with `x-okf-scp.original: true`?
* Should a body link be able to point at a **concept id** in place of a
  path? OKF turns only `http`, `https` and `mailto` into links, so a
  link to `urn:uuid:...` would be plain text, with a finding, in every
  other reader. A front matter key such as `x-okf-scp.related: [ids]`
  would not.
* Should other namespaces than `uuid` be limited, for example to
  registered ones?
* How does the bundle viewer show it: comments hung on the concept id,
  "written on revision n", a switch of language?
