---
type: Package
title: "@okfmono/okf-react"
description: React components for a page of an OKF bundle, what each needs as props, the labels in English and German, and the rules the components keep.
tags: [package, react, rendering, i18n, trust]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# What it is for

`@okfmono/okf-react` renders what the other packages read: the body of a
page, warning blocks, the trust display, the contract card of an Attested
Computation, the head line and the front matter. The components are server
components of React 19 (only `tier-badge` is a client component), bring
class names but no style sheet, and take every word from a set of labels
`t`.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `markdown` | the body as React elements: CommonMark with GFM, every link and image through the one resolver, footnotes kept and joined to sources, headings one level down with ids, element ids on the places of the body, warning blocks | `OkfMarkdown`, `RenderContext`, `RenderLabels`, `headingId()`, `placeId()` |
| `warning` | a warning block: signal word panel, hazard signs, message | `WarningBlock`, `WarningImage`, `warningFromPre()` |
| `trust` | badges, the deprecated banner, the notice "due for review", the sources panel and the provenance panel | `Badges`, `DeprecatedBanner`, `StaleNotice`, `SourcesPanel`, `ProvenancePanel`, `ActorView`, `SourceCredibility`, `PROVENANCE_ID`, `SOURCES_ID` |
| `tier-badge` | the badge of a trust tier that opens the provenance panel (client) | `TierBadge`, `TierIcon` |
| `contract-card` | the card of an Attested Computation: runtime, parameters, computation, executor, attester, attestability | `ContractCard` |
| `head-line` | type, path, resource, tags and the last change of a page | `HeadLine`, `HeadLinePage` |
| `path-field` | a path field as a link to a page or a file, or as text | `PathFieldView`, `Lookup` |
| `front-matter` | the disclosure with the raw front matter | `AllFrontMatter` |
| `markers` | the compact markers of a list entry (tier, deprecated, stale, malformed) and the same as words | `CompactMarkers`, `outlineSuffix()` |
| `time` | an instant in UTC in the language of the UI, the raw value as tooltip | `Instant`, `formatInstant()` |
| `icons` | the line icons of actors, tiers and lifecycle | `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon`, `ReviewedIcon`, `ConfirmedIcon`, `UnverifiedIcon`, `ClockIcon`, `ArchiveIcon`, `DraftIcon` |
| `fill` | placeholders of a label filled with React nodes | `fill()` |
| `labels-en`, `labels-de` | the labels: sections `reading`, `trust`, `markers`, `contract`, `findings` | `okfEn`, `okfDe`, `OkfLabels` |
| `i18n` | the languages the labels know, the tags for `Intl`, `format()` | `LOCALES`, `Locale`, `INTL_LOCALE`, `toLocale()`, `format()` |
| `media-view` | the shape of a file the renderer embeds or links | `MediaView` |

# Labels and languages

Every component takes `t: OkfLabels`. An application with a dictionary of
its own spreads the sections of `okfEn` and `okfDe` into it; its
dictionary then satisfies `OkfLabels` and goes to the components as it
is. `OkfMarkdown` takes the subset `RenderLabels` in its context, which
`okfEn.reading` satisfies. Placeholders are `{name}` and are filled with
`format()`. A test checks that both label sets have the same keys and
placeholders and name every finding code.

# Rules the components keep

- **The resolver decides.** `OkfMarkdown` overrides every `a` and `img`
  and outputs only addresses that `RenderContext.page`, `media` or
  `bundleLink` returned. A link the resolver refuses stays text, marked,
  with the reason as tooltip. Raw HTML is not output.
- **Footnotes stay intact.** The ids, `data-footnote-ref`,
  `data-footnote-backref` and the hidden heading of `remark-gfm` are
  passed on; a footnote whose label is the `id` of a source becomes a
  citation.
- **Words of the standard only.** The trust display never says "true",
  "correct", "approved" or "attested"; stale means "due for review". The
  contract card offers nothing to run.
- **No style.** Class names `okf-*` and `okf-safety*` are the hooks; the
  application brings the CSS.
- **`markdown` needs Node** (`node:crypto` for `placeId()`), so it renders
  on the server. `next/link` is imported for links between pages.

# Tests

`packages/okf-react/test/`: `reading` (the renderer with links,
footnotes, images, ids and warning blocks; the contract card; badges,
banners and panels with a fixed clock on the index of the fixtures; the
table of contents) and `labels`.
