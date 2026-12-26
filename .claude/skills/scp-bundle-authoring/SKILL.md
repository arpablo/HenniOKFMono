---
name: scp-bundle-authoring
description: Use when creating or editing an OKF bundle that uses the OKF Structured Concept Profile (x-okf-scp) with concept ids, revisions, languages, relations, copies and variants, or the types OKF-Map, OKF-Skill and OKF-Plugin of the OKF Viewer.
---

# Writing bundles with the OKF Structured Concept Profile

The specification is the bundle `manuals/okf-structured-concept-profile/`
(draft 0.2). It decides, not this skill: when in doubt, read its page in
`rules/`. Examples are `examples/fina-s1-scp` and `examples/fina-s2-scp`.
OKF itself is at https://okf.md (v0.3). Maps, skills and plugins are no
part of the profile since draft 0.2 (decision 73). Their specification is
the bundle `manuals/okf-viewer-extensions/`.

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
  profile: "0.2"   # always quoted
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
  `variant-of`/`has-variant`, `requires`/`required-by`,
  `has-hazard`/`hazard-of` and the symmetric `see-also`. Write each relation once, on the concept it belongs to
  best.
- A target is a path (as an OKF path field, relative or from the root
  with a leading `/`, inside the bundle) or a URN (in any bundle).
- `contains` describes the matter, what is a part of what, independent
  of maps.
- Whoever writes `supersedes` also marks the old concept as OKF asks,
  with `status: deprecated` and `superseded_by`.

## Hazards (decision 73)

- A safety message is a concept of its own with `type: OKF-Hazard` and
  the block `x-okf-hazard` with `level` (`danger`, `warning`, `caution`
  or `notice`) and, where needed, `sign`, `symbol` and `standard`. The
  body is the message. Do not write the signal word: the viewer sets it
  from the level in the language of the reader.
- A concept names its hazards with `relations: { has-hazard: [...] }`,
  by path or URN. Write it on the concept, not `hazard-of` on the
  hazard. Nothing is inherited over `contains`.
- Raise the revision of a concept that gains or loses a hazard.
- The rules are in `manuals/okf-viewer-extensions/hazards.md`, an
  example is `examples/fina-s1-scp/safety/hazards/`.
- To show a hazard at the step it warns about, or to reuse any text,
  embed it: a link with the title `embed` alone in its paragraph,
  `[Hot surface](../safety/hazards/hot-surface.md "embed")`. Link the
  copy in the language of the page, and only a concept of the same
  bundle. The rules are in `manuals/okf-viewer-extensions/embeds.md`.

## Maps, skills and plugins (decision 73)

The `type` of a concept marks them, in a bundle with or without the
profile. Never write the key `role` of draft 0.1: it is reported as
`scp-role-retired` and ignored.

- **`type: OKF-Map`**: the structure is the lists of the body, one after
  the other, nested, each entry beginning with a link
  (`* [Title](path.md) - optional description`). An entry may link a
  folder, a concept or another map, without cycles. Headings over the
  lists become groups. A bundle may hold any number of maps.
- **`type: OKF-Skill`**: the body holds instructions for an agent, the
  `description` says when to use it. A concept the body links travels
  with the skill as a reference, and so does a target of `requires`.
- A skill that reads current pages of the viewer over MCP says so with
  `x-okf-mcp: optional` or `x-okf-mcp: required` in its front matter.
  Without the key it is offline. Any other value blocks the approval of
  a release.
- **`type: OKF-Plugin`**: its skills are the skills its body links and
  the targets of `relations.contains`, by path or URN. Do not link a
  skill the plugin should not hold. A skill may stand in several
  plugins.
- With the profile, raise the revision of a map when an entry is added,
  removed, moved or reordered, of a skill when what an agent does
  changes, of a plugin when it gains or loses a skill.
- The OKF Viewer offers the skills of a bundle and each plugin concept
  as plugins for Claude Code and Codex at `/plugins` (decision 72). The
  name of a skill in a plugin is its file name. An example is
  `examples/okf-review-skills`.

## What OKF still asks

Every page with front matter and its line in the `index.md` of its
folder, an entry in `log.md` for a change, `generated.at` up to date. A
bundle that is read is never changed. What does not fit is a finding.

## Checking

- `npm run check-bundle -- <path> --fail-on info` lists the findings of a
  bundle, `scp-*` among them. For the copies of a concept in several
  bundles name the folder that holds them.
- In code, `readBundle(dir, name).findings` of `@okfmono/okf/bundle` returns the
  findings (see `tests/examples.test.ts`). Aim for no `scp-*` or `map-*` error or
  warning (the list is in `rules/consumers.md`).
- In the repository run `npx vitest run tests/examples.test.ts`, then
  `npm run check`. A new example bundle joins the list of that test and
  `examples/library.json`.
- A determination the specification does not cover is named to the user
  and entered as unconfirmed, as `context/decisions.md` says.
