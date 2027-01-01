---
type: Reference
title: Trust and concepts
description: "The components that show how far a page can be trusted and what concept it is. Badges, banners, notices and the provenance panel, the tier badge, the panel of a concept under the Structured Concept Profile and the contract card."
tags: [components, trust, provenance, concepts, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T13:09:00Z" }
---

# Trust

The trust of a page is computed when the page is shown, never stored. The
components get the result and show it. A tier or a status always shows an
icon and a word, never colour alone.

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `Badges` | `trust.tsx` | the badges of the head, the tier where the bundle uses trust, and draft or an unknown status | `trust`, `lifecycle`, `showTier`, `t` |
| `TierBadge` | `tier-badge.tsx`, client | the tier as icon and text, a button that opens the provenance panel and moves the focus there | `tier`, `text`, `label`, `panel` |
| `TierIcon` | `tier-badge.tsx`, client | the icon of a tier alone | `tier` |
| `DeprecatedBanner` | `trust.tsx` | the banner of a deprecated page, with its replacement as a link when `superseded_by` resolves | `superseded`, `lookup`, `t` |
| `StaleNotice` | `trust.tsx` | the notice of a page due for review or with an unreadable date | `staleness`, `locale`, `t` |
| `SourceChangedNotice` | `trust.tsx` | the notice that a source inside the bundle changed after the check of the page, from `sourceChangedSince()` of `@okfmono/okf/trust` | `sources`, `locale`, `t` |
| `ProvenancePanel` | `trust.tsx` | a closed panel with who generated the page and when, every verification event and the tier with its explanation | `trust`, `tier`, `generated`, `staleness`, `usesTrust`, `locale`, `t` |
| `SourcesPanel` | `trust.tsx` | the sources of a page with their usage window and the credibility of sources inside the bundle | `sources`, `usageWindow`, `lookup`, `locale`, `t`, `credibility`, `collapsible` |
| `ActorView` | `trust.tsx` | an actor with the icon of its form and its id | `actor`, `t` |

`PROVENANCE_ID` and `SOURCES_ID` are the element IDs of the two panels.
`TierBadge` takes the ID of the provenance panel as `panel`.

# Concepts of the Structured Concept Profile

Pass `part` to `ConceptPanel` for one view. Use `overview` for translations,
`connections` for copies and relations and `technical` for identity.
Omit the property for the complete section.

**`ConceptPanel`** (`concept-panel.tsx`) is the panel "Concept" of a page
under the OKF Structured Concept Profile. It shows the concept id with a
link to all its places, the revision, the language, the relations grouped
by name, the copies in other bundles ("Also in") and the translations.

| Prop | What it is |
| --- | --- |
| `scp` | the profile data of the page, `PageScp` |
| `relations` | from `pageRelations()` of `@okfmono/okf-index/profile` |
| `copies` | from `conceptCopies()` |
| `comments` | the open comments on other copies, from `commentsOnCopies()` |
| `bundle` | the slug of the bundle of the page |
| `conceptHref`, `href`, `bundleTitle` | functions for the address of a concept, the address of a page and the title of another bundle |
| `locale`, `t` | language and labels |

In the comment mode the panel is an area of places. Each place has an
element ID from what it names (`conceptPlaceId`), not from its position.
A comment so stays with its relation when other relations come.

**`NewerRevisionNotice`** stands above the body when the concept has a
higher revision elsewhere, such as an older copy or a translation that is
behind. It takes `scp`, `newer`, `href` and `t`.

# Other parts of the head

| Component | Module | What it shows | Props |
| --- | --- | --- | --- |
| `ContractCard` | `contract-card.tsx` | the card of an Attested Computation with runtime, parameters, executor, attester and the state line. It never runs anything and never says "attested". | `contract`, `attestability`, `lookup`, `t` |
| `Instant` | `time.tsx` | an instant in UTC, the raw value as its tooltip | `iso`, `raw`, `locale` |
| `CopyId` | `copy-id.tsx`, client | a button that copies an id and says whether it worked | `value`, `labels` |

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `Badges`

![Badges in the style variant OKF](../images/components/badges.png)

![Badges in the style variant Playground](../images/components/badges-playground.png)

## `TierBadge`

![TierBadge in the style variant OKF](../images/components/tier-badge.png)

![TierBadge in the style variant Playground](../images/components/tier-badge-playground.png)

## `DeprecatedBanner`

![DeprecatedBanner in the style variant OKF](../images/components/deprecated-banner.png)

![DeprecatedBanner in the style variant Playground](../images/components/deprecated-banner-playground.png)

## `StaleNotice`

![StaleNotice in the style variant OKF](../images/components/stale-notice.png)

![StaleNotice in the style variant Playground](../images/components/stale-notice-playground.png)

## `ProvenancePanel`

![ProvenancePanel in the style variant OKF](../images/components/provenance-panel.png)

![ProvenancePanel in the style variant Playground](../images/components/provenance-panel-playground.png)

## `SourcesPanel`

![SourcesPanel in the style variant OKF](../images/components/sources-panel.png)

![SourcesPanel in the style variant Playground](../images/components/sources-panel-playground.png)

## `ConceptPanel`

![ConceptPanel in the style variant OKF](../images/components/concept-panel.png)

![ConceptPanel in the style variant Playground](../images/components/concept-panel-playground.png)

## `NewerRevisionNotice`

![NewerRevisionNotice in the style variant OKF](../images/components/newer-revision-notice.png)

![NewerRevisionNotice in the style variant Playground](../images/components/newer-revision-notice-playground.png)

## `ContractCard`

![ContractCard in the style variant OKF](../images/components/contract-card.png)

![ContractCard in the style variant Playground](../images/components/contract-card-playground.png)

`TierIcon` stands in the tier badge, `ActorView` and `Instant` in the provenance panel, and `CopyId` in the panel of a concept. They have no picture of their own.
