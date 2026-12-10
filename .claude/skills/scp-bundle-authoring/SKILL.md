---
name: scp-bundle-authoring
description: Use when creating or editing an OKF bundle that uses the OKF Structured Concept Profile (x-okf-scp) with concept ids, revisions, languages, maps, relations, copies and variants.
---

# Writing bundles with the OKF Structured Concept Profile

The specification is the bundle `manuals/okf-structured-concept-profile/`
(draft 0.1). It decides, not this skill: when in doubt, read its page in
`rules/`. Examples are `examples/fina-s1-scp` and `examples/fina-s2-scp`.
OKF itself is at https://okf.md (v0.3).

## Principles

- A bundle with the profile stays valid OKF. Every key of the profile
  lies in **one** mapping, `x-okf-scp` (lowercase): never flat keys,
  never keys of your own inside it.
- Identity (the concept id) and position (bundle and path) are apart.
  The id stays when a page is moved, renamed, reworded or copied.
- Only pages with a `type` are concepts. The root `index.md` only
  declares the profile. An `index.md` below the root (no front matter)
  and `log.md` carry no id.

## The root index.md

```yaml
---
okf_version: "0.3"
title: ...
x-okf-scp:
  profile: "0.1"   # always quoted
  lang: en         # BCP 47, the language of every page without its own
---
```

## A concept

```yaml
---
type: Procedure
title: Making espresso
description: ...
tags: [...]
generated: { by: ..., at: "..." }
x-okf-scp:
  id: urn:uuid:<a new random v4 or v7, lowercase>
  revision: 1
  # lang: de       # only when it differs from the root
  # role: map      # only for a map; skill or plugin for those
  # relations: ...
---
```

- **id**: optional, a URN of any namespace (`urn:<NID>:<NSS>`) without
  `?+`, `?=` or `#`. Without a scheme of its own a producer takes
  `urn:uuid:` with a freshly generated UUID
  (`python3 -c 'import uuid; print(uuid.uuid4())'`). Never make one up
  or copy one. An id once used is never given to another concept.
  Readable URNs belong in the examples of articles only.
- **revision**: a whole number from 1. Raise it by at least 1 when the
  meaning changes: a statement added, removed or corrected, a value, a
  rule, an example, a variant. Do not raise it for spelling, formatting,
  a moved paragraph or a new link. Never lower it, never reset it on a
  move. The entry in `log.md` may name it ("revision 4: ...").
- **lang**: translations share the id and differ in language, in one
  bundle or in parallel bundles. Each carries the revision it reflects.
  A translation not yet brought up to date keeps its old number and is
  reported as outdated.

## Copies and variants across bundles (decisions 58 and 62)

- The same id, language and revision in two bundles means the same text,
  but for `generated` and `x-okf-scp`. A text that differs, if only in a
  name, is another concept with an id of its own.
- Such a concept names the first with `relations: { variant-of: [urn:...] }`.
- Before sharing an id, compare the bodies word for word, such as with
  `diff`.

## Relations (decisions 60 and 61)

```yaml
  relations:
    contains: [parts/pump.md]
    variant-of: [urn:uuid:...]
    see-also: ../operation/settings.md   # a single target may stand without a list
```

- Types `contains`/`part-of`, `supersedes`/`superseded-by`,
  `variant-of`/`has-variant`, `requires`/`required-by` and the symmetric
  `see-also`. Write each relation once, on the concept it belongs to
  best.
- A target is a path (as an OKF path field, relative or from the root
  with a leading `/`, inside the bundle) or a URN (in any bundle).
- `contains` describes the matter, what is a part of what, independent
  of maps.
- Whoever writes `supersedes` also marks the old concept as OKF asks,
  with `status: deprecated` and `superseded_by`.

## Skills and plugins (decision 68)

- A skill is a concept with `role: skill`: its body holds instructions
  for an agent, its `description` says when to use it. A plugin is a
  concept with `role: plugin` that names its skills in
  `relations.contains`, by path or URN. A skill may stand in several
  plugins. Spec: `rules/skills-and-plugins.md` of the profile.
- Raise a skill's revision when what an agent does changes, a plugin's
  when it gains or loses a skill.
- The OKF Viewer offers the skills of a bundle and each plugin concept
  as plugins for Claude Code and Codex at `/plugins` (decision 72). A
  page a skill needs travels with it only when the skill names it with
  `requires`. The name of a skill in a plugin is its file name. An
  example is `examples/okf-review-skills`.

## Maps (decision 59)

- An ordinary concept with any `type` the author chooses and
  `role: map` in `x-okf-scp`. Only `role: map` makes it a map.
- The structure is the first list of the body, nested, each entry
  beginning with a link (`* [Title](path.md) - optional description`).
  An entry may link a folder, a concept or another map, without cycles.
- Exactly one list at the top level. Raise the revision when an entry is
  added, removed, moved or reordered, not when only a link text is
  reworded.
- A bundle may hold any number of maps.

## What OKF still asks

Every page with front matter and its line in the `index.md` of its
folder, an entry in `log.md` for a change, `generated.at` up to date. A
bundle that is read is never changed. What does not fit is a finding.

## Checking

- `readBundle(dir, name).findings` of `@okfmono/okf/bundle` returns the
  findings (see `tests/examples.test.ts`). Aim for no `scp-*` error or
  warning (the list is in `rules/consumers.md`).
- In the repository run `npx vitest run tests/examples.test.ts`, then
  `npm run check`. A new example bundle joins the list of that test and
  `examples/library.json`.
- A determination the specification does not cover is named to the user
  and entered in `context/decisions.md` as unconfirmed.
