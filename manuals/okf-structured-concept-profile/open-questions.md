---
type: Note
title: Open questions
description: What this draft only guesses and what still has to be decided.
tags: [profile, draft, questions]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:45:00Z" }
x-okf-scp:
  id: urn:uuid:c7e14b92-3f08-4a6d-b5e2-9d01f8a3c476
  revision: 10
---

# Decided

* **The name** is *OKF Structured Concept Profile*.
* **One block**: every key of the profile lies in a block under the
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
* **Maps**: a bundle may hold several maps, concepts that hold the
  structure of its content, with id, revision and language like every
  concept. The profile defines no type for them; the author chooses one,
  and the front matter marks the concept as a map.
* **Relations**: classified links in the front matter, from a fixed
  vocabulary, stored in one direction, the inverse derived; a target is
  a path or a URN; `supersedes` fits the `superseded_by` of OKF.
* **`contains` and maps are independent**: `contains` describes the
  matter, a map the reading; neither implies the other.
* **Copies in several bundles**: copies of the same revision have the
  same text, else they diverge (`scp-revision-diverged`); among equal
  revisions the reader shows the copy of the bundle it comes from;
  comments stay with their bundle, and the other copies say how many
  there are.

# Guessed in this draft, to be confirmed

1. **The keys in the block**: `profile`, `id`, `revision`, `lang`, `role`,
   `relations`; no
   other key of a producer in the block (`scp-key-unknown`).
2. **Absent keys**: the revision MAY be absent and counts as 1; the
   language comes from the root when the page names none.
3. **The URN** of the id: `uuid` offered where a producer has no
   namespace of its own, lowercase, without r-, q- and f-components; equal by RFC 8141.
4. **Translations** share the revision number, and a lower revision
   among translations means "outdated". Parallel bundles need no key of
   their own: the URN relates their concepts.
5. **Split, merge and retire** use `status: deprecated` and
   `superseded_by` of OKF, with no key of the profile.
6. **The mark of a map** is `role: map` in `x-okf-scp`, and its
   structure is the first nested list of links in its body; a map may
   link other maps, and a change of its structure raises its revision.
7. **The vocabulary of relations**: `contains`, `supersedes`,
   `variant-of`, `requires`, `see-also`, each also under its inverse
   name, which a reader turns around. Translations need no relation:
   the same id in another language says it.
8. **Skills and plugins** are concepts with `role: skill` and
   `role: plugin`. A plugin names its skills with `contains`, a skill may
   stand in several plugins, and a new revision of a skill does not raise
   the revision of its plugins.
9. **The finding codes** `scp-...` and their severities.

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
* Which further **roles** for agents are needed, such as `agent` or
  `command`?
* How does a reader hand a **plugin with its skills** to an agent, for
  example over MCP, and in which form?
* Should the root name a **main map** that a reader shows first, for
  example `x-okf-scp.map: <path>` in the root `index.md`?
* Should a map list its entries **by concept id** in the front matter
  as well, so that it survives a move without being edited?
* Should a map be able to link concepts of **other bundles**?
* Which further relation types are needed, such as `derived-from`,
  `example-of` or `implements`?
* How does the bundle viewer show it: comments hung on the concept id,
  "written on revision n", a switch of language?
