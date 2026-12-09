---
type: Specification
title: Consumers
description: What a reader that knows the profile does, and the findings it reports.
tags: [profile, consumer, findings]
generated: { by: claude-code/2.1.339, at: "2026-12-09T11:45:00Z" }
x-okf-scp:
  id: urn:uuid:b81c3e06-5d9f-4a27-9b40-e6f2a7c18d53
  revision: 8
---

# A reader that does not know the profile

It reads the bundle as plain OKF. The key `x-okf-scp` is an extension
key: kept, never rejected, shown with the rest of the front matter. A
bundle that uses the profile loses nothing in such a reader.

# A reader that knows the profile

1. It applies the profile only to a bundle whose root declares it
   ([Declaring the profile](declaration.md)).
2. It MUST NOT reject a bundle or a page because of the profile, and
   MUST NOT change a bundle. Whatever does not follow the profile
   becomes a finding.
3. It names a concept with a valid and unique concept id by that id.
   Its records, such as comments, ratings and bookmarks, hang on the
   bundle and the id, so that they stay when the page moves. A record
   stays with the bundle it was made in; on a copy of the concept in
   another bundle the reader SHOULD say how many records the other
   copies hold, such as "2 comments in Fina S1", and link them.
   A concept without a valid and unique id, which the profile allows, is
   named by its path, as in plain OKF; a missing id is no finding.
4. It finds a concept by its id as well as by its path. Where several
   bundles hold the same id in the same language, it SHOULD show the
   one with the highest revision and MAY offer the others. Among copies
   of the same revision it SHOULD show the one in the bundle the reader
   comes from, and else offer the copies to choose from.
5. It determines the language and the revision of every concept, and
   relates translations by their id, in one bundle and across all the
   bundles it reads.
6. It finds the [maps](maps.md) of a bundle and reads their structure,
   and reads the [relations](relations.md) of every concept in both
   directions.
7. It MAY remember the revision of a concept between two readings of
   the bundle and report a revision that went down.

# Findings

These finding codes are proposed for a reader that knows the profile.
Severities follow the scale of OKF: an error is a rule a producer MUST
keep, a warning one it SHOULD keep, an info a remark.

| Code | Severity | When | What the reader does |
| --- | --- | --- | --- |
| `scp-not-mapping` | error | the value of `x-okf-scp` is no mapping | reads the page, or the bundle at the root, as without the profile |
| `scp-key-unknown` | info | a key in `x-okf-scp` that the profile does not define | keeps it and ignores it |
| `scp-version-unknown` | warning | `x-okf-scp.profile` names a version the reader does not know, or is no string | applies the newest version it knows |
| `scp-id-invalid` | error | `x-okf-scp.id` is no URN of the [form](concept-id.md) | ignores the id; names the concept by its path |
| `scp-id-duplicate` | error | two concepts of one language in one bundle share an id | gives the id to neither; names both by their paths |
| `scp-id-outside` | warning | `x-okf-scp.id` on the root `index.md` or on a page without `type` | ignores it |
| `scp-revision-invalid` | error | `x-okf-scp.revision` is no whole number of 1 or more | treats the concept as without revision |
| `scp-revision-diverged` | warning | two copies of a concept with the same id, language and revision differ in their text, but for `generated` and `x-okf-scp` | shows each copy as it is |
| `scp-revision-decreased` | warning | the revision is lower than the reader saw before | shows the page; keeps the records |
| `scp-lang-invalid` | error | `x-okf-scp.lang` is no BCP 47 tag | treats the language as unknown |
| `scp-role-unknown`, `scp-map-empty`, `scp-map-entry`, `scp-map-cycle` | info, warning | see [Maps](maps.md) | see there |
| `scp-relation-shape`, `scp-relation-unknown`, `scp-relation-target`, `scp-relation-cycle`, `scp-relation-superseded` | error, info, warning | see [Relations](relations.md) | see there |
| `scp-translation-outdated` | info | a translation has a lower revision than another of its concept | shows the page with a notice |

A finding of the profile never decides whether the bundle is conformant
with OKF: that depends on OKF alone.
