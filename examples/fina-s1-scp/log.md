# Update Log

## 2026-12-15
* **Update**: Armin Pfarr reviewed every page. Each page with front matter carries `verified: { by: "human:armin-pfarr", at: "2026-12-15T12:00:00Z" }`. The text is unchanged.

## 2026-12-11
* **Update**: each safety message stands again where it stood in the text, as an embed of its hazard, a link with the title `embed` alone in its paragraph. A reader that knows embeds shows the hazard there as its box, every other reader shows the link. The pages that changed carry revision 3.
* **Update**: the safety messages are pages of their own of the type `OKF-Hazard` under [Hazards](safety/hazards/index.md), each with its level in `x-okf-hazard`. The pages that held them name them with the relation `has-hazard` and carry a higher revision. The three notes on the environment stay in the text as blocks.

## 2026-12-10
* **Create**: [Your first espresso](first-espresso.md), a reading path from unpacking the machine to the first cup. It is a map (`type: OKF-Map`) and the same in both manuals.

## 2026-12-09
* **Create**: this copy of `fina-s1` with the OKF Structured Concept Profile, draft 0.1: the map `x-okf-scp` at the root (profile, language) and on every concept (concept id, revision). Nothing else is changed. Pages whose text is the same in both manuals carry the same concept id and revision; a page whose text differs for the Fina S2, if only in the name of the machine, is a concept of its own with an id of its own and the relation `variant-of` to its page of the Fina S1.

## 2026-12-01
* **Update**: [Reading the pressure gauge](operation/reading-the-pressure-gauge.md) no longer names a pressure of over 11 bar, which the overpressure valve rules out. Now the needle reaches 9.5 bar at once, and the espresso only drips. Corrected in the German source as well.

## 2026-11-30
* **Create**: English translation of the operating manual of the Fina S1 from HennisPakete (DYXML package `fina-s1`, state of 2026-11-25T12:00:00Z), made from the German OKF bundle that HenniDYXML converted from that package. Folders, file names, images and anchors are English, and every page keeps the `x-dyxml-*` keys of its German topic. The pages are [About this manual](about-this-manual.md), [Safety](safety/index.md), [Product description](product/index.md), [Setting up](setup/index.md), [Operation](operation/index.md), [Cleaning and care](cleaning-and-care/index.md), [Faults](faults/index.md) and the [Appendix](appendix/index.md) with the glossary.
