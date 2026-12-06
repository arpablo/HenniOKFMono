---
type: Reference
title: OKF v0.3 consumer rules
description: Every normative rule of OKF v0.3 that a consumer of bundles can meet, numbered 1 to 93, with how the packages of this repository handle it; the tests name these numbers.
tags: [okf, rules, conformance, tests]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# How to read this list

Every normative rule of the Open Knowledge Format v0.3 that a reader of
bundles can meet, numbered 1 to 93. The tests of `@okfmono/okf` and
`@okfmono/okf-index` name these numbers ("rule 12: ends at the next line
that is exactly ---"), so a rule leads to its test and back. "Who" is C
(consumer), P (producer) or V (validator). The requirement is paraphrased;
the standard at https://okf.md is authoritative. "n/a" means the rule does
not apply to a reader, with the reason. The finding codes in the last
column are listed in [Finding codes](findings.md).

### §3 Bundle structure

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 1 | §3 | P | distribution as Git repository, archive or subdirectory | directory and Git sources; archives are unpacked by the operator |
| 2 | §2, §8.1 | C | a root `index.md` with front matter marks the bundle root in a larger repository | recognized as one bundle; without it the subdirectories are candidates |
| 3 | §3.1 | P | do not use `index.md`, `log.md` for concepts | n/a: producer rule; the reading core creates no pages |
| 4 | §3.1 | C | never treat `index.md`, `log.md` as concepts | kinds `index`, `log` |
| 5 | §3.1 | C | a tag view may be built from a scan of front matter | no tag view; the tags are shown in the head line and searched |
| 6 | §3.2(1) | C | a concept is a non-reserved `.md` with front matter and non-empty `type` | kind `concept` |
| 7 | §3.2(2) | C, V | a `.md` without front matter or `type` is no concept; validators warn | kind `other`, warning `not-a-concept`, shown as page with a note |
| 8 | §3.2(3) | C | a non-`.md` file is an asset; target of links and path fields; images may be embedded | media table, path fields resolve to assets |
| 9 | §3.2(4) | C | names starting with a dot are not part of the bundle | not read, not served, `path-hidden` |
| 10 | §3.2(5) | C | read only under the root, do not follow symlinks out | realpath check; inner symlinks skipped |

### §4 Concept documents

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 11 | §4 | P, C | the file starts with a line exactly `---` | strict split |
| 12 | §4 | C | the block ends at the next line exactly `---` | strict split |
| 13 | §4 | P, C | YAML 1.2 mapping with the core schema | core schema; non-mapping is `front-matter` |
| 14 | §4 | P; C MAY | no duplicate keys; consumers may reject | rejected, `front-matter` |
| 15 | §4 | P | quote values that look like numbers or booleans | read as text, `value-unquoted` |
| 16 | §4 | P | no custom YAML tags | unknown tag makes the block unreadable |
| 17 | §4 | P | a modifying producer does not re-serialize unchanged values | the reading core modifies no bundle; the import of `@okfmono/okf-knowledge-base` changes only its own keys and keeps every other line byte for byte (`setKeys`) |
| 18 | §4.1 | P; C MUST | `type` required; accept unknown types | any string accepted, shown as it is |
| 19 | §4.1 | C MAY | title from the file name if absent | `title`, first heading, file name |
| 20 | §4.1 | – | `description` for index entries, snippets, previews | head line, tiles, search, agent tools |
| 21 | §4.1 | – | `resource` is the canonical URI of the asset | resolved as a path field, linked by kind |
| 22 | §4.1 | – | `tags` is a list of short strings | list; scalar is one tag |
| 23 | §4.1 | P; C MUST NOT | extension keys at any level; never reject them | kept, "All front matter", `extension-unprefixed` |
| 24 | §4.1 | P MUST | a modifying producer keeps unknown keys | the import keeps every key of the original, extension keys included |
| 25 | §4.2 | – | CommonMark with GFM tables and `[^label]` footnotes | `remark-gfm`; footnote attributes kept |
| 26 | §4.2 | – | conventional headings Schema, Examples, Computation | ordinary headings; Computation for the contract |
| 27 | §4.2, §5.1 | – | attribute a claim with a footnote labeled by `sources[].id` | footnote citations |

### §5 Provenance, trust, lifecycle

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 28 | §5 | C | families optional; their absence marks unverified; never reject | signals are advisory |
| 29 | §5 | – | the timestamp keys and their two RFC 3339 forms | one parser |
| 30 | §5 | C MUST | accept quoted and YAML-native timestamps; native date = 00:00 UTC | core schema keeps both as strings |
| 31 | §5 | P | date-time form for `generated.at`, `verified[].at` | `timestamp-date-only` |
| 32 | §5.1 | P, C | each `sources` entry has `resource` | entry ignored without it, `entry-incomplete` |
| 33 | §5.1 | – | `id`, `title`, `author`, `usage_count`, `last_modified`, `usage_window` | sources panel |
| 34 | §5.1 | C | the footnote label is the join key; do not parse footnote text | the trust model |
| 35 | §5.1 | C SHOULD | read `usage_count` as liveness and trend, not as a score | shown as "uses in window", never ranked |
| 36 | §5.1 | C MAY | read the sources of an in-bundle source recursively | one level deep in the sources panel |
| 37 | §5.2 | P | `generated.by` required; `generated.at` is the last meaningful change | read and shown |
| 38 | §5.2 | C | events need `by` and `at`, else ignored; the latest `at` is the most recent check | the trust model |
| 39 | §5.2 | C MUST | a bare `verified` mapping is a list of one | metadata model, rule 2 |
| 40 | §5.3 | C MUST | tier only from current events; earlier events may be shown as history | the trust model, "History" |
| 41 | §5.3 | C | unverified, machine-confirmed, human-reviewed | the trust model |
| 42 | §5.3 | C MUST NOT | never reject a page without trust front matter; tiers are advisory | badges only; no access depends on them |
| 43 | §5.4 | C | `status` vocabulary; absent = stable; unknown is not stable; show the raw value | the trust model |
| 44 | §5.4 | C SHOULD | `superseded_by` only with deprecated; current filters follow it | banner, current-only filter |
| 45 | §5.5 | C | stale when `now >= stale_after`; stale means re-check | notice at request time |
| 46 | §5.5 | – | empty or null `stale_after` is absent | metadata model, rule 1 |
| 47 | §5.5 | C MUST NOT, SHOULD | unparseable is never fresh; show as malformed | "Review date malformed" |

### §6 Links and paths

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 48 | §6(1) | C | a value with a scheme is an absolute URL | resolver rule 1; non-allowlisted schemes as text with `link-scheme` |
| 49 | §6(2) | C | `/` resolves from the root | resolver rule 2 |
| 50 | §6(3) | C | other values resolve from the file's directory | resolver rule 3 |
| 51 | §6, §11.2 | C MUST | resolve both in-bundle forms | for links, images, signs and path fields |
| 52 | §6, §11.2 | C MUST NOT | outside the root is external; never read it locally | `path-outside`, never read |
| 53 | §6 | P | URI references, percent-encoding | decoded once; query dropped |
| 54 | §6 | – ; P SHOULD NOT | paths are case-sensitive; avoid paths that differ only by case | exact lookup; `path-case-clash` |
| 55 | §6.1 | C | a link refers to a concept when it resolves to a concept file | edges only to concepts |
| 56 | §6.1 | C | only `[text](target)` and reference-style links are links | both collected; wikilinks stay text |
| 57 | §6.1, §11.2 | C MUST | accept broken links; not malformed | marked span, info `link-broken` |
| 58 | §6.2 | C | path fields resolve per §6; a source may be a descriptor | resolver for all path fields and `license` |
| 59 | §6.2, §12.1 | C MAY | root fallback for bare paths in 0.2 and earlier | applied, `path-fallback` |
| 60 | §6.3 | – | `references/` is a convention | no special treatment |
| 61 | §6.4 | – | graph edges: links and path fields to concepts | `edge` table and "Linked from" panel, "Computations used" |

### §7 Actors

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 62 | §7 | – | `<producer>/<version>` and `<scheme>:<id>`; `human:`, `team:`, `process:` | parsed and shown |
| 63 | §7 | C MUST | accept other schemes, treat them as non-human | as the trust model says |
| 64 | §7 | P MUST | `human:` for what a person wrote or confirmed; `team:` is machine-confirmed | n/a: the packages write no actor; read by `@okfmono/okf/actor` |

### §8 Index files and bundle metadata

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 65 | §8 | – | `index.md` in any directory for progressive disclosure | folder page and order of the outline |
| 66 | §8 | P, V | an `index.md` below the root has no front matter | error `index-front-matter` |
| 67 | §8 | P SHOULD | entries include the linked description | n/a: producer rule; not checked |
| 68 | §8 | C MAY | make an index for a directory without one | the folder is a level of the outline without page |
| 69 | §8.1 | – | root keys `okf_version`, `title`, `description`, `license` | "Bundle metadata"; license as path or SPDX text |
| 70 | §8.1 | – | extension keys of the root index apply to the bundle | "All front matter" of the bundle page |
| 71 | §8.1 | P MUST | a regenerating producer keeps the root front matter | the reading core never writes; the import writes the root `index.md` of the knowledge base bundle only, never one of an original |
| 72 | §8.1 | P SHOULD | every bundle has a root `index.md` with `okf_version` | `index-missing`, `okf-version-missing` |

### §9 Log files

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 73 | §9 | – | `log.md` at any level, grouped by date, newest first | kind `log`; `log-order` |
| 74 | §9 | P MUST, V | date headings `YYYY-MM-DD` | error `log-date` |
| 75 | §9 | P, V | `log.md` has no front matter | error `log-front-matter` |

### §10 Attested Computations

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 76 | §10.1, §10.5 | – | a standalone concept `type: Attested Computation`, found by scan or link | contract card; "Computations used" |
| 77 | §10.2 | P | `runtime` required | `runtime-missing`; "Not attestable" |
| 78 | §10.2 | P | `parameters` entries `{name, type, required}`, `required` default false | parameters table, `entry-incomplete` |
| 79 | §10.2 | – | `computation`, `executor`, `attester` as path fields, `executor.receipt` list | resolved and shown on the card |
| 80 | §10.2, §11.2 | C MUST NOT | never show a value as attested without `runtime` and `attester` | the components show no values and never say "attested" |
| 81 | §10.3 | C MUST | locate the computation; missing means not attestable | locator on the card, `computation-missing` |
| 82 | §10.3 | P SHOULD | exactly one fenced block in Computation | `computation-blocks`, `computation-twice` |
| 83 | §10.3 | agent MUST NOT | an agent never writes or edits the computation | the packages give agents read access only |
| 84 | §10.5, §11.2 | C SHOULD | gate values; show failed attestations | n/a: a viewer runs nothing and has no receipt or verdict |

### §11 Conformance and consumer rules

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 85 | §11.1 | – | conformant when every block parses as a mapping and reserved files follow §8, §9 | severity error and the conformance line |
| 86 | §11.2(1) | C | null, empty string, empty list are absent | metadata model, rule 1 |
| 87 | §11.2(2) | C MUST | one item is a list for `tags`, `sources`, `verified`, `parameters`; scalar tags not split | metadata model, rule 2 |
| 88 | §11.2 | C MUST NOT | never reject a bundle for missing fields, unknown types or keys, broken links, missing `index.md` | every bundle is shown; root index optional |
| 89 | §11.2(3) | C SHOULD | ignore an entry without its required key and warn | `entry-incomplete` |
| 90 | §11.2(4) | C MAY | keep a value outside its vocabulary, may warn | `value-unknown` |
| 91 | §11.2 | C SHOULD | staleness only from `stale_after` | the trust model |

### §12 Versioning

| # | § | Who | Requirement in short | How the packages handle it |
| --- | --- | --- | --- | --- |
| 92 | §12 | C SHOULD, SHOULD NOT | best effort for an unknown version, do not refuse | read as 0.3, `okf-version-unknown` |
| 93 | §12.1, B.1 | C MAY | fallbacks for 0.2 and earlier: root-relative path fields, `timestamp` when `generated` is absent, `# Citations` | first two applied, `# Citations` stays body |
