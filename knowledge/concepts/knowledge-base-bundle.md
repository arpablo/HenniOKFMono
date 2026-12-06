---
type: Concept
title: The knowledge base bundle
description: Why original bundles are imported into one knowledge base bundle, and how the import keeps identity and origin, sorts by type, writes maps and introductions, joins equal pages, and reports what it cannot do.
tags: [knowledge-base, import, identity, maps]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# Why

Original bundles stay as their producers wrote them. Several of them often
hold the same page: a procedure shared by two products, a concept repeated
in two manuals. The **knowledge base bundle** holds every page once, as an
**information object** with an identity of its own, and remembers where it
came from. It is ordinary OKF 0.3 at every moment, so every reader can
read it.

# The layout

```
knowledge-base/
  index.md              the root: title, description, license, a list of the types
  map/
    index.md
    fina-s1.md          one map per original bundle
  procedure/
    index.md            a plain list of the pages of the type
    daily-cleaning.md
  introduction/
    index.md
    care.md             the text an index.md held beside its list
  images/
  files/
```

# The keys of an imported page

```yaml
type: "Procedure"
x-henni-id: "0b8f6c1e-5d5c-4f0e-9a39-3f1f6b2f4c11"
x-henni-lang: "en"
x-henni-origin:
  - { bundle: "fina-s1", path: "care/daily-cleaning.md", type: "Procedure", text: "5c1d..." }
  - { bundle: "fina-s2", path: "care/daily-cleaning.md", type: "How-to", text: "5c1d..." }
```

| Key | Meaning |
| --- | --- |
| `x-henni-id` | the identity of the information object, a UUID (`ID_KEY`) |
| `x-henni-origin` | one entry per original bundle and path: the slug, the file, the type as the original names it, the fingerprint of the text (`ORIGIN_KEY`) |
| `x-henni-lang` | the language, when the root `index.md` of the original names one (`LANG_KEY`) |
| `type` | the type the application mapped the original type to |

Every other line of the front matter stays byte for byte. The fingerprint
(`textFingerprint()`) covers the front matter without `type` and these
keys, and the body as written. The prefix `x-henni-` is kept for
compatibility with existing knowledge base bundles.

# The steps of an import

1. **The license.** When the licenses of the original and the knowledge
   base bundle differ and none was chosen, nothing is written
   (`different-licenses`, state `blocked`). Only this stops an import.
2. **The pages.** Every page with a `type` is a candidate. An `index.md`
   whose body holds text beside its list of links gives a candidate of type
   `Introduction`. A page without a type is left out (`page-without-type`).
3. **The type.** `mapType` names the folder and type; without an answer
   the page keeps its type in a folder named after it (`type-not-assigned`).
4. **The identity.** A page whose origin is there already is that page; a
   page with a valid `x-henni-id` keeps it; a page with the same folder,
   name, language and text as one that is there gets its identifier; any
   other page gets a new UUID.
5. **The file.** `<folder>/<name>.md`; when two information objects of
   one type have the same name, each file gets an addition to its name
   (`name-collision`).
6. **The links.** Every link, image, reference definition, warning image
   and path field is resolved in the original and rewritten to the file in
   the knowledge base bundle; only the target changes. The files they name
   are taken along into `images/` and `files/`.
7. **The map.** `map/<slug>.md`, type `Map`: the outline of the original
   as a nested list of links, the introduction of a folder first in its
   section. Written anew at every import, keeping its identifier.
8. **The lists.** The `index.md` of every type folder and the root
   `index.md` are written anew.

# Joining and keeping apart

- **The same page in a second bundle** gets one more entry in
  `x-henni-origin`; nothing else changes.
- **One link, one target.** When the rewritten body differs only because a
  link leads elsewhere under the second bundle, the page gets a file of its
  own with the same identifier (`split-by-link`): a variant.
- **Importing again.** A page with the same text is left alone. A page
  whose text changed in the original is not written; the knowledge base
  keeps its text (`origin-changed`).

# The findings of an import

| Code | When |
| --- | --- |
| `different-licenses` | the licenses differ and none was chosen; nothing is written |
| `page-without-type` | a page has no `type`; it is not imported |
| `type-not-assigned` | `mapType` gave no type; the page keeps its own |
| `name-collision` | two objects of one type have the same name |
| `same-identifier` | another text of the same language carries the same `x-henni-id`, and none supersedes the other |
| `split-by-link` | a link or image resolves differently per map; one file per target |
| `differs-in-links` | the text differs from another only in the targets of links or images; two objects |
| `target-missing` | a link leads to a page that is not in the knowledge base bundle; it stays as written |
| `origin-changed` | the original changed since its import; the knowledge base keeps its text |

# Reading through maps

A page is read under a map named in the address (`?map=<name>`,
`MAP_PARAM`): outline, previous and next, the trail and the links follow
that map. Without a map the page names the maps that hold it, and the
reader chooses; there is no default. Variants (files with the same
identifier) are offered beside each other. See `maps.ts` in
[@okfmono/okf-knowledge-base](../packages/okf-knowledge-base.md).

# Not built

Versions of an information object, joining objects by hand, and languages
beyond `x-henni-lang`.
