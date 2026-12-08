---
type: Specification
title: Language
description: The language of a page as a BCP 47 tag, and translations as pages with the same concept id.
tags: [profile, language, translation]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: language
x-scp-revision: 2
---

# Form

The language is the value of `x-scp-lang`: a language tag of BCP 47,
such as `en`, `de`, `de-AT` or `pt-BR`. Case does not matter; a
producer SHOULD write the language in lowercase and the region in
uppercase.

The language of a page is

1. its own `x-scp-lang`, else
2. the `x-scp-lang` of the root `index.md`, else
3. unknown.

The key names the language of the body and of `title` and
`description`. A page in several languages at once names the main one.

# Translations

A translation is possible in two ways, and a bundle may use both.

**In the same bundle.** Two or more concepts of one bundle with the
**same concept id** and **different languages** are translations of one
concept. Each is a page of its own with its own path; the paths need
not be related.

**In parallel bundles.** One bundle per language. Their root `index.md`
files carry the same `x-scp-bundle-id` and different `x-scp-lang`; a
concept in one of them and a concept with the same concept id in
another are translations of one concept. The bundle id has the form of
a [concept id](concept-id.md); a producer chooses it once and keeps it.

```yaml
---
okf_version: "0.3"
title: Plant handbook
x-scp-profile: "0.1"
x-scp-lang: en
x-scp-bundle-id: plant-handbook
---
```

In both ways a concept without a concept id has no translation the
profile knows of.

For both ways:

* Every translation carries the revision of the concept it reflects.
  When the meaning changes in one language, the producer raises the
  revision there; the other translations keep their number until they
  are brought up to date and then take the same number.
* The newest revision among the translations is the revision of the
  concept. A translation with a lower number is **outdated**, and a
  consumer SHOULD say so, with a link to the newest one.
* A consumer that shows a concept SHOULD offer its other languages,
  and MAY pick the one that fits the reader.

A bundle with one language needs no `x-scp-lang` on its pages: the
key at the root says it once.

The profile does not say which translation was the original. Whether
it should is one of the [Open questions](../open-questions.md).
