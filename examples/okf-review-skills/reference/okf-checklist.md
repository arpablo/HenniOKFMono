---
type: Reference
title: Checklist of OKF 0.3
description: What to check in a bundle against the Open Knowledge Format 0.3, in the order of a review, with the finding code and severity of each check and whether it decides conformance.
tags: [reference, okf, conformance, checklist]
generated: { by: claude-code/2.1.358, at: "2026-12-29T14:30:00Z" }
x-okf-scp:
  id: urn:uuid:968d8998-d4ae-4bb3-9caf-5449d2ad1f20
  revision: 5
---

# Checklist of OKF 0.3

The checks of a review against the Open Knowledge Format, version 0.3,
in the order in which a reviewer meets them. The standard at
https://okf.md decides. This page paraphrases it, and the column "§"
names the section to read.

The codes are those the OKF Viewer reports, so a review by hand and a
review by the viewer speak the same language. The severities are
`error`, `warning` and `info`.

## What decides conformance

A bundle is conformant with OKF 0.3 when it has none of these four
findings. Every other finding leaves it conformant.

| Code | When |
| --- | --- |
| `front-matter` | a front matter block cannot be read as a YAML mapping |
| `index-front-matter` | an `index.md` below the root has front matter |
| `log-front-matter` | a `log.md` has front matter |
| `log-date` | a date heading of a `log.md` is not `YYYY-MM-DD` |

## 1. The files

| Check | § | Code | Severity |
| --- | --- | --- | --- |
| The root has an `index.md`. | 8.1 | `index-missing` | warning |
| The front matter of the root `index.md` names `okf_version`. | 8.1 | `okf-version-missing` | warning |
| The version is one the standard knows, such as `"0.3"`. | 12 | `okf-version-unknown` | info |
| No `index.md` below the root has front matter. | 8 | `index-front-matter` | error |
| No `log.md` has front matter. | 9 | `log-front-matter` | error |
| Every heading of level 2 in a `log.md` is a date `YYYY-MM-DD`. | 9 | `log-date` | error |
| The dates of a `log.md` stand newest first. | 9 | `log-order` | warning |
| No two paths differ only by upper and lower case. | 6 | `path-case-clash` | warning |

Files and folders whose name starts with a dot are not part of the
bundle. Do not check them.

## 2. The front matter of a page

A page is every Markdown file but `index.md` and `log.md`.

| Check | § | Code | Severity |
| --- | --- | --- | --- |
| The file starts with a line that is exactly `---`, and the block ends at the next such line. | 4 | `not-a-concept` | warning |
| The block is a YAML mapping without a key that stands twice and without a custom tag. | 4 | `front-matter` | error |
| The page has a `type` that is not empty. Without one it is no concept. | 3.2 | `not-a-concept` | warning |
| A value that looks like a number or a boolean is quoted, such as `title: "2026"`. | 4 | `value-unquoted` | warning |
| `tags` is a list, not one string. | 4.1 | `tags-scalar` | warning |
| A key of your own starts with `x-`. | 4.1 | `extension-unprefixed` | info |
| No key of an earlier version is used, such as `timestamp` in place of `generated`. | 12.1 | `legacy-key` | warning |

Any `type` is allowed. An unknown type is no finding.

## 3. Provenance, trust and lifecycle

All of these keys are optional. A page without them is unverified, not
faulty.

| Check | § | Code | Severity |
| --- | --- | --- | --- |
| Every time is an RFC 3339 value, such as `"2026-03-01T09:00:00Z"`. | 5 | `timestamp-malformed` | warning |
| `generated.at` and `verified[].at` have a time of day, not only a date. | 5 | `timestamp-date-only` | warning |
| An actor has the form `<producer>/<version>` or `<scheme>:<id>`, such as `human:ada`. | 7 | `actor-malformed` | warning |
| Every entry of `sources` has a `resource`, every entry of `verified` has `by` and `at`. | 5.1, 5.2 | `entry-incomplete` | warning |
| No two entries of `sources` share an `id`. | 5.1 | `source-id-duplicate` | warning |
| A source with `usage_count` has a `usage_window`, its own or that of the page. | 5.1 | `usage-window-missing` | warning |
| The label of a footnote is the `id` of an entry of `sources`. | 5.1 | `footnote-source` | info |
| The newest entry of `verified` is not older than `generated.at`. | 5.3 | `verification-outdated` | info |
| `status` is `draft`, `stable` or `deprecated`. | 5.4 | `value-unknown` | warning |
| `superseded_by` stands only on a page with `status: deprecated`. | 5.4 | `superseded-not-deprecated` | warning |
| `stale_after` has not passed. | 5.5 | `stale` | info |

## 4. Links and paths

A target with a scheme is an address. A target that starts with `/`
resolves from the root of the bundle. Every other target resolves from
the folder of its file. This holds for links, images and the path
fields of the front matter, such as `resource`, `superseded_by` and
`license`.

| Check | § | Code | Severity |
| --- | --- | --- | --- |
| A link to a Markdown file leads to a file that exists. | 6.1 | `link-broken` | info |
| A link uses the scheme `http`, `https` or `mailto`. | 6 | `link-scheme` | info |
| A path field leads to a file that exists. | 6.2 | `path-unresolved` | warning |
| No path leaves the root of the bundle. | 6 | `path-outside` | warning |
| No path leads into a folder whose name starts with a dot. | 3.2 | `path-hidden` | warning |
| A bare path field resolves from the folder of its file, not only from the root. | 6.2, 12.1 | `path-fallback` | warning |
| An image or a linked file exists. | 3.2 | `media-missing` | warning |
| An image or a linked file has a type a viewer serves, such as PNG, JPEG, SVG or PDF. | 3.2 | `media-type` | info |

A broken link is allowed. It marks a page that is not written yet, so
it is an info and never an error.

## 5. Attested Computations

Only for a concept of the type `Attested Computation`.

| Check | § | Code | Severity |
| --- | --- | --- | --- |
| The front matter names a `runtime`. | 10.2 | `runtime-missing` | warning |
| The front matter names an `attester`. | 10.2 | `attester-missing` | info |
| The computation exists, as the file of `computation` or as the section "Computation" of the body. | 10.3 | `computation-missing` | warning |
| It is given once, not as a file and as a section. | 10.3 | `computation-twice` | warning |
| The section "Computation" holds exactly one fenced code block. | 10.3 | `computation-blocks` | warning |
| Every entry of `parameters` has a `name` and a `type`. | 10.2 | `entry-incomplete` | warning |

Never write or change a computation yourself, and never present a value
as attested.

## 6. Maps, hazards, embeds, definitions, skills and plugins

These checks are no rules of OKF. The OKF Viewer knows the types
`OKF-Map`, `OKF-Hazard`, `OKF-Typedef`, `OKF-Tagdef`, `OKF-Skill` and
`OKF-Plugin` by their name, and it knows embeds. None of these findings decides conformance.

| Check | Code | Severity |
| --- | --- | --- |
| The body of a concept of the type `OKF-Map` links pages of the bundle. | `map-empty` | warning |
| Every item of its lists has a link or items with links below it, and a link at its start leads to a concept, a folder or a map of the bundle. | `map-entry` | warning |
| Following the maps a map links never leads back to it. | `map-cycle` | warning |

A concept of the type `OKF-Hazard` is a safety message. Its block
`x-okf-hazard` states the level and may name images and a standard.

| Check | Code | Severity |
| --- | --- | --- |
| `x-okf-hazard` has a `level`, and it is `danger`, `warning`, `caution` or `notice`, in upper or lower case. | `hazard-level` | warning |
| `sign` and `symbol`, where they stand, each lead to a file of the bundle. | `hazard-image` | warning |
| `x-okf-hazard` is a mapping and holds only the keys `level`, `sign`, `symbol` and `standard`. | `hazard-block` | info |

An embed is a link with the title `embed`, such as
`[Hot surface](hot-surface.md "embed")`. It takes the text of another
concept into the page.

| Check | Code | Severity |
| --- | --- | --- |
| The link stands alone in its paragraph. The paragraph may stand in a list item. | `embed-inline` | warning |
| It leads to a concept of the bundle, not to an `index.md`, a `log.md`, another file or an address. | `embed-target` | warning |
| A fragment in the link names a heading of the target. | `embed-section` | warning |
| Following the embeds of a page never leads back to it. | `embed-cycle` | warning |
| No embed begins a chain of more than three embeds. | `embed-depth` | warning |

An embed whose target does not exist is a broken link and gets
`link-broken` only.

A concept of the type `OKF-Typedef` says what a type means, one of the
type `OKF-Tagdef` what a tag means. The title is the name of the type or
the tag, and `x-okf-aliases` lists its other names.

| Check | Code | Severity |
| --- | --- | --- |
| `x-okf-aliases` is a list of names. | `vocabulary-aliases` | warning |
| No other definition of the same kind in the bundle has the same name or alias, in upper or lower case. | `vocabulary-duplicate` | warning |

A concept of the type `OKF-Rule` says in the block `x-okf-rule` what the
concepts of its bundle need. Its findings have the title of the rule.

| Check | Code | Severity |
| --- | --- | --- |
| `x-okf-rule` has a `severity`, a list `require` and only keys and values the viewer knows. | `rule-invalid` | warning |

The viewer has no finding for skills and plugins. Check them all the
same and name what you see as a remark.

* A concept of the type `OKF-Skill` has a `description` that says when
  it applies.
* A concept of the type `OKF-Plugin` links at least one skill.
* A page a skill needs for its work is linked in its body.

## What is no finding

* a missing `title`, `description`, `tags` or trust key,
* a type or a key you do not know,
* a folder without an `index.md`,
* a page that no `index.md` lists. The standard recommends the entry
  but a reader does not check it. Name it as a remark outside the
  findings when you see it.
