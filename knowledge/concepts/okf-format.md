---
type: Concept
title: OKF as the packages read it
description: Bundles, kinds of files, front matter, addresses, the one resolver, findings and conformance, as the reading core applies OKF v0.3.
tags: [okf, format, bundle, resolver, findings]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# A bundle

A bundle is a folder of Markdown pages with YAML front matter. The root
`index.md` with front matter marks the root and names `okf_version`,
`title`, `description` and `license`. Every folder may have an
`index.md` that lists its pages; below the root it has no front matter.
`log.md` files list changes under date headings `YYYY-MM-DD`, newest
first. The standard is https://okf.md; the packages follow v0.3 and read
0.2 and 0.1 with the fallbacks the standard allows.

# Kinds of files

| Kind | What |
| --- | --- |
| `concept` | a Markdown file with front matter and a non-empty `type` |
| `index` | an `index.md`: a folder page and the order of the outline |
| `log` | a `log.md` |
| `other` | a Markdown file without front matter or `type`: shown, with the finding `not-a-concept` |
| asset | any other file: a target of links and path fields, an image to embed |

# Front matter

The block exists only when the first line is exactly `---`; it ends at the
next line that is exactly `---`. It is parsed as YAML 1.2 with the core
schema, so `yes` stays a string and a date stays text until the
timestamp parser reads it. A block that is no mapping, has duplicate keys
or a custom tag is unreadable (`front-matter`, an error that decides
conformance). Extension keys (`x-...`) are kept and never rejected.

The metadata model normalizes what was read: null, an empty string and an
empty list are absent; one item stands for a list of one for `tags`,
`sources`, `verified` and `parameters`; a value outside its vocabulary is
kept and reported (`value-unknown`).

# Addresses

A page's route is its path without `.md`; a folder's route is that of its
`index.md`. An application looks every address up in the index and never
turns an address into a file path. The default addresses of
`@okfmono/okf/addresses` are `/read/<bundle>/<route>`,
`/media/<bundle>/<file>?v=<version>` and `/bundles/<bundle>`.

# The one resolver

Every link, image, warning sign and path field goes through `resolve()`:

1. A value with a URI scheme is an absolute URL. Only `http`, `https`,
   `mailto` and `okf-bundle` become links (`LINK_SCHEMES`); any other
   scheme stays text with `link-scheme`.
2. A value starting with `/` resolves from the bundle root.
3. Any other value resolves from the directory of the file.
4. A target outside the root is never read (`path-outside`); a target
   with a name starting with a dot is not part of the bundle
   (`path-hidden`); a target that does not exist is a broken link, marked
   but accepted (`link-broken`).

Percent-encoding is decoded once; a query is dropped. In 0.2 and earlier a
bare path field falls back to the root (`path-fallback`).

# Findings and conformance

Whatever the reader cannot show as meant becomes a finding with a code, a
severity, the file and, where known, the line. A bundle is conformant with
OKF 0.3 when every front matter block parses as a mapping and the reserved
files follow §8 and §9. All codes are in [Finding codes](../reference/findings.md),
all rules in [OKF v0.3 consumer rules](../reference/consumer-rules.md).

# Warning blocks

A fenced code block with the info string `warning` holds the fields of a
safety notice (`level`, `signal`, `title`, `sign`, `symbol`, `standard`)
and below them the message. It is an agreement of these packages, not part of OKF: a reader
that does not know it shows a code block. A faulty block stays a code
block and gives the finding `warning-block`.
