---
type: Reference
title: Checklist of the Structured Concept Profile
description: What to check in a bundle that declares the OKF Structured Concept Profile, draft 0.2, with the finding code and severity of each check.
tags: [reference, profile, conformance, checklist]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:45:00Z" }
x-okf-scp:
  id: urn:uuid:a70ec098-44b8-4c8b-a27a-85725416a119
  revision: 3
---

# Checklist of the Structured Concept Profile

The checks of a review against the OKF Structured Concept Profile, draft
0.2. The profile puts every key into one block of the front matter, the
mapping `x-okf-scp`. Its specification decides, and this page
paraphrases it.

The codes are those the OKF Viewer reports. No finding of the profile
decides whether a bundle is conformant with OKF.

## 1. The root

| Check | Code | Severity |
| --- | --- | --- |
| The value of `x-okf-scp` in the root `index.md` is a mapping. | `scp-not-mapping` | error |
| `profile` is a quoted string with a version the profile knows, `"0.1"` or `"0.2"`. | `scp-version-unknown` | warning |
| `lang`, when it stands there, is a BCP 47 tag, such as `en` or `de-AT`. | `scp-lang-invalid` | error |
| The root carries no `id`. It declares the profile and is no concept. | `scp-id-outside` | warning |

A root without `lang` is allowed. The profile recommends the key, so
name its absence as a remark.

## 2. The block of a page

| Check | Code | Severity |
| --- | --- | --- |
| The value of `x-okf-scp` is a mapping. | `scp-not-mapping` | error |
| The block holds only the keys `id`, `revision`, `lang` and `relations`. | `scp-key-unknown` | info |
| `id` is a URN, `urn:<NID>:<NSS>`, without `?+`, `?=` and `#`. | `scp-id-invalid` | error |
| `id` stands only on a concept, a page with a `type`. | `scp-id-outside` | warning |
| No two concepts of the same language in the bundle share an `id`. | `scp-id-duplicate` | error |
| `revision` is a whole number of 1 or more. | `scp-revision-invalid` | error |
| `lang` is a BCP 47 tag. | `scp-lang-invalid` | error |
| The block has no key `role`. Draft 0.1 marked maps, skills and plugins with it. Now the `type` of a page does that. | `scp-role-retired` | info |

Two ids are equal when only the case of `urn:`, of the namespace or of
a UUID differs. Compare them that way.

A concept without `id` is allowed and no finding. A concept without
`revision` counts as revision 1.

## 3. Relations

The key `relations` is a mapping from a type to one target or a list of
targets. The types are `contains`, `supersedes`, `variant-of`,
`requires`, `has-hazard` and `see-also`, and the inverse names `part-of`,
`superseded-by`, `has-variant`, `required-by` and `hazard-of`. A target
is a path in the bundle or a URN.

| Check | Code | Severity |
| --- | --- | --- |
| `relations` is a mapping, and every target is a string. | `scp-relation-shape` | error |
| Every type is one of the vocabulary. | `scp-relation-unknown` | info |
| A path leads to a concept of the bundle and does not leave it. | `scp-relation-target` | warning |
| Following `contains` or `supersedes` never leads back to the concept. | `scp-relation-cycle` | warning |
| A concept named by `supersedes` does not name another page in its own `superseded_by`. | `scp-relation-superseded` | warning |
| A page named by `has-hazard` has the type `OKF-Hazard`. | `scp-hazard-target` | info |

A URN that no concept of the bundle carries may live in another bundle.
From one folder you cannot tell. Name it as not checked.

## 4. Translations and copies

| Check | Code | Severity | Needs |
| --- | --- | --- | --- |
| A translation has the revision of the newest page of its concept. | `scp-translation-outdated` | info | every bundle that holds the concept |
| Two copies with the same id, language and revision have the same text, but for `generated` and `x-okf-scp`. | `scp-revision-diverged` | warning | both bundles |
| A revision is not lower than at an earlier reading. | `scp-revision-decreased` | warning | the earlier state |
| An embed, a link with the title `embed`, leads to the copy in the language of its page when the bundle holds one. | `scp-embed-language` | warning | the bundle |

Within one bundle, translations are concepts with the same id and
different languages. Compare their revisions. For every check you need
what the last column names.

## What is no finding

* a concept without an id or without a revision,
* an id in a namespace you do not know,
* a block `x-okf-scp` in a bundle whose root does not declare the
  profile. There it is an ordinary extension key.
