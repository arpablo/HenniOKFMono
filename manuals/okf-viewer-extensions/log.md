# Update Log

## 2027-01-01
* **Update**: [Rules of a bundle](rules.md) says how the rules of one bundle count for a whole library.
* **Create**: [Rules of a bundle](rules.md) describes the type `OKF-Rule` with the block `x-okf-rule`. The start page and the [Overview](overview.md) name it.

## 2026-12-30
* **Update**: [Layout of a bundle](layout.md) names the layout `hippo` in its example, which was called `rhino` before.

## 2026-12-29
* **Create**: [Definitions of types and tags](vocabulary.md) describes the types `OKF-Typedef` and `OKF-Tagdef` with the key `x-okf-aliases`, and the shared vocabulary of a library. The start page and the [Overview](overview.md) name them.

## 2026-12-28
* **Create**: [Layout of a bundle](layout.md) describes the key `x-okf-viewer-layout`.
* **Update**: [Hazards](hazards.md) and [Embeds](embeds.md) say where a hazard stands. One the text embeds stands at that place only, every other one before the text. A hazard of an embedded page stands before the embedded text.

## 2026-12-27
* **Update**: [Embeds](embeds.md) says that a hazard of the page stands in the place of an embed of it whose target does not exist.

## 2026-12-26
* **Update**: [Maps](maps.md) says that a map sets the order of reading, that a link to a page of the map stays in the map, that all lists of a map count, that headings and bold lines over them make groups, and that the links of the text count when no list has any.

## 2026-12-20
* **Update**: the bundle has a cover image, a photo on [its start page](index.md).

## 2026-12-17
* **Update**: [Maps](maps.md) says that the viewer offers a map as a card on the start page of the bundle.

## 2026-12-15
* **Update**: [Skills and plugins](skills-and-plugins.md) says that the viewer offers a plugin only after an admin approved it, and that it assigns the version.
* **Update**: [Skills and plugins](skills-and-plugins.md) describes the key `x-okf-mcp`, with which a skill declares that it reads current pages of the viewer over MCP.

## 2026-12-11
* **Update**: [Hazards](hazards.md) names the three forms of a box, the subtle one and those after ISO 3864 and ANSI Z535.6.
* **Create**: [Embeds](embeds.md), a link with the title `embed` that stands alone in its paragraph and takes in the text of the concept it leads to, with the two states of the reading view, the limits, what stays with the target and the findings. The start page and the [Overview](overview.md) name it.
* **Create**: [Hazards](hazards.md), the type `OKF-Hazard` for a safety message as a page of its own, with the block `x-okf-hazard`, the four levels, the two ways to join a hazard with a concept and the block `warning` in a text. [Overview](overview.md) follows.
* **Create**: the bundle with the [Overview](overview.md), [Maps](maps.md) and [Skills and plugins](skills-and-plugins.md). The two pages come from the bundle of the OKF Structured Concept Profile and keep their concept ids. A map, a skill and a plugin are now marked by their type, `OKF-Map`, `OKF-Skill` and `OKF-Plugin`, and no longer by the key `role` of the profile.
