---
type: Note
title: Open questions
description: What this draft only guesses and what still has to be decided.
tags: [profile, draft, questions]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:00:00Z" }
x-scp-id: open-questions
x-scp-revision: 1
---

# Decided

* **The name** is *OKF Structured Concept Profile*.

# Guessed in this draft, to be confirmed

1. **Extension keys with the producer `scp`**: `x-scp-profile`,
   `x-scp-id`, `x-scp-revision`, `x-scp-lang`, flat beside the keys of
   OKF. A nested map `x-scp: { id, revision, lang }` would also be
   valid OKF; flat keys are easier to read and to search.
2. **Required fields**: in a bundle that declares the profile, the
   concept id SHOULD be on every concept (a missing one is a warning,
   not an error); the revision MAY be absent and counts as 1; the
   language comes from the root when the page names none.
3. **Form of the id**: lowercase letters, digits, `-` and `.`, up to
   128 characters, unique per bundle and language, never reused.
4. **Translations** live in the same bundle, as pages with the same id
   and another language, and share the revision number.
5. **The revision** is raised for changes of meaning only, and a lower
   revision among translations means "outdated".
6. **Split, merge and retire** use `status: deprecated` and
   `superseded_by` of OKF, with no key of the profile.
7. **The finding codes** `scp-...` and their severities.

# Open

* Should translations also be possible as **parallel bundles**, one per
  language, related by the same ids?
* Should the profile name the **original language** of a concept, for
  example with `x-scp-original: true`?
* Should a body link be able to point at a **concept id** in place of a
  path? OKF turns only `http`, `https` and `mailto` into links, so a
  scheme such as `id:` would be plain text, with a finding, in every
  other reader. A front matter key such as `x-scp-related: [ids]`
  would not.
* Should a concept be addressable **across bundles**, with a bundle id
  of the profile at the root?
* Should the revision be raised for **every** change, which a tool can
  check, rather than for changes of meaning, which only an author can
  judge?
* How does the bundle viewer show it: comments hung on the concept id,
  "written on revision n", a switch of language?
