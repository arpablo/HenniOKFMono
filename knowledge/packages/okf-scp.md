---
type: Package
title: "@okfmono/okf-scp"
description: The OKF Structured Concept Profile as an extension of the reading core; its one module, the reader it hands to readBundle(), and what stays in the index.
tags: [package, scp, profile, extensions, relations]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What it is for

The OKF Structured Concept Profile gives a concept an id, a revision, a
language and relations in the block `x-okf-scp` of its front matter (the
bundle `manuals/okf-structured-concept-profile`). This package reads the
profile of one bundle. It stands on [@okfmono/okf](okf.md), which knows
nothing of the profile, and [@okfmono/okf-index](okf-index.md) stands on
it (decision 73, step 4).

# The module

| Module | What | Exports |
| --- | --- | --- |
| `scp` | the profile, draft 0.2, for a bundle whose root declares it in `x-okf-scp` with version 0.1 or 0.2: concept ids as URNs (RFC 8141), revisions, languages (BCP 47), relations with their inverses and `superseded_by`. Duplicate ids, relation targets and cycles become findings `scp-...`, the key `role` of draft 0.1 becomes `scp-role-retired`, and a target of `has-hazard` that is no hazard becomes `scp-hazard-target`. While the extension `embeds` is on too, an embed that leads to a copy in another language than its page, although the bundle holds the copy in that language, becomes `scp-embed-language` (`embedLanguages()`). Each concept carries the fingerprint of its text without `generated` and `x-okf-scp` (`conceptText()`), for the comparison of copies in the index | `scpReader`, `profileOf()`, `readProfile()`, `embedLanguages()`, `conceptText()`, `isUrn()`, `urnKey()`, `canonicalLang()`, `ScpProfile`, `ScpConcept`, `ScpRelation`, `ScpRef`, `RelationType`, `RELATION_TYPES`, `SCP_KEY`, `SCP_VERSIONS` |

# How it joins the reader

`readBundle()` of `@okfmono/okf/bundle` takes readers of extensions in
`ReadOptions.readers`. `scpReader` is such a reader for the extension
`scp`. It runs while that extension is on, and `profileOf()` gives the
profile it read, or null.

```ts
import { readBundle } from "@okfmono/okf/bundle";
import { profileOf, scpReader } from "@okfmono/okf-scp/scp";

const bundle = readBundle(root, "manual", { readers: [scpReader] });
const profile = profileOf(bundle);
```

`buildIndex()` of `@okfmono/okf-index/build` hands the reader over itself,
so an application that builds an index needs no line for it.

# What stays elsewhere

- The codes `scp-...` stand in `FINDING_CODES` of `@okfmono/okf/findings`
  with every other code, and the extension `scp` in the register of
  `@okfmono/okf/extensions`.
- The tables and the questions of the profile in the index are the modules
  `profile` and `profile-check` of [@okfmono/okf-index](okf-index.md).
- The concept behind it is in
  [The Structured Concept Profile](../concepts/structured-concept-profile.md).

# Tests

`packages/okf-scp/test/scp.test.ts` and
`packages/okf-scp/test/hazard-relation.test.ts`
([Tests](../reference/testing.md)).
