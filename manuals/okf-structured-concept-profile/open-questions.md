---
type: Note
title: Open questions
description: What this draft only guesses and what still has to be decided.
tags: [profile, draft, questions]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: open-questions
x-scp-revision: 2
---

# Decided

* **The name** is *OKF Structured Concept Profile*.
* **The concept id is optional**: a concept may have none, and a
  missing id is no finding.
* **Translations** are possible in the same bundle and in parallel
  bundles, one per language.
* **The revision** is raised for changes of meaning only, such as a new
  variant of the concept.

# Guessed in this draft, to be confirmed

1. **Extension keys with the producer `scp`**: `x-scp-profile`,
   `x-scp-id`, `x-scp-revision`, `x-scp-lang`, flat beside the keys of
   OKF. A nested map `x-scp: { id, revision, lang }` would also be
   valid OKF; flat keys are easier to read and to search.
2. **Absent keys**: the revision MAY be absent and counts as 1; the
   language comes from the root when the page names none.
3. **Form of the id**: lowercase letters, digits, `-` and `.`, up to
   128 characters, unique per bundle and language, never reused.
4. **Translations** share the revision number, and a lower revision
   among translations means "outdated". Parallel bundles are related by
   the root key `x-scp-bundle-id`.
5. **Split, merge and retire** use `status: deprecated` and
   `superseded_by` of OKF, with no key of the profile.
6. **The finding codes** `scp-...` and their severities.

# Open

* Should the profile name the **original language** of a concept, for
  example with `x-scp-original: true`?
* Should a body link be able to point at a **concept id** in place of a
  path? OKF turns only `http`, `https` and `mailto` into links, so a
  scheme such as `id:` would be plain text, with a finding, in every
  other reader. A front matter key such as `x-scp-related: [ids]`
  would not.
* Should a concept be addressable **across bundles** that are no
  translations, by the `x-scp-bundle-id` and the concept id?
* How does the bundle viewer show it: comments hung on the concept id,
  "written on revision n", a switch of language?
