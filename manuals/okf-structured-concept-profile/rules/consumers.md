---
type: Specification
title: Consumers
description: What a reader that knows the profile does, and the findings it reports.
tags: [profile, consumer, findings]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:00:00Z" }
x-scp-id: consumers
x-scp-revision: 1
---

# A reader that does not know the profile

It reads the bundle as plain OKF. The keys `x-scp-...` are extension
keys: kept, never rejected, shown with the rest of the front matter. A
bundle that uses the profile loses nothing in such a reader.

# A reader that knows the profile

1. It applies the profile only to a bundle whose root declares it
   ([Declaring the profile](declaration.md)).
2. It MUST NOT reject a bundle or a page because of the profile, and
   MUST NOT change a bundle. Whatever does not follow the profile
   becomes a finding.
3. It names a concept with a valid and unique concept id by the bundle
   and the id, and its records, such as comments, ratings and
   bookmarks, hang on that name, so that they stay when the page moves.
   A concept without a valid and unique id is named by its path, as in
   plain OKF.
4. It finds a concept by its id as well as by its path.
5. It determines the language and the revision of every concept, and
   relates translations by their id.
6. It MAY remember the revision of a concept between two readings of
   the bundle and report a revision that went down.

# Findings

These finding codes are proposed for a reader that knows the profile.
Severities follow the scale of OKF: an error is a rule a producer MUST
keep, a warning one it SHOULD keep, an info a remark.

| Code | Severity | When | What the reader does |
| --- | --- | --- | --- |
| `scp-version-unknown` | warning | `x-scp-profile` names a version the reader does not know, or is no string | applies the newest version it knows |
| `scp-id-missing` | warning | a concept of a bundle that declares the profile has no `x-scp-id` | names the concept by its path |
| `scp-id-invalid` | error | `x-scp-id` is not of the [form](concept-id.md) | ignores the id; names the concept by its path |
| `scp-id-duplicate` | error | two concepts of one language share an id | gives the id to neither; names both by their paths |
| `scp-id-outside` | warning | `x-scp-id` on the root `index.md` or on a page without `type` | ignores it |
| `scp-revision-invalid` | error | `x-scp-revision` is no whole number of 1 or more | treats the concept as without revision |
| `scp-revision-decreased` | warning | the revision is lower than the reader saw before | shows the page; keeps the records |
| `scp-lang-invalid` | error | `x-scp-lang` is no BCP 47 tag | treats the language as unknown |
| `scp-translation-outdated` | info | a translation has a lower revision than another of its concept | shows the page with a notice |

A finding of the profile never decides whether the bundle is conformant
with OKF: that depends on OKF alone.
