# Update Log

## 2026-12-15
* **Update**: Armin Pfarr reviewed every page. Each page with front matter carries `verified: { by: "human:armin-pfarr", at: "2026-12-15T12:00:00Z" }`. The text is unchanged.

## 2026-12-11
* **Update**: each safety message stands again where it stood in the text, as an embed of its hazard, a link with the title `embed` alone in its paragraph. A reader that knows embeds shows the hazard there as its box, every other reader shows the link. The pages that changed carry revision 3.
* **Update**: the safety messages are pages of their own of the type `OKF-Hazard` under [Hazards](safety/hazards/index.md), each with its level in `x-okf-hazard`. The pages that held them name them with the relation `has-hazard` and carry a higher revision. The three notes on the environment stay in the text as blocks.

## 2026-12-10
* **Create**: [Your first espresso](first-espresso.md), a reading path from unpacking the machine to the first cup. It is a map (`type: OKF-Map`) and the same in both manuals.

## 2026-12-09
* **Create**: this copy of `fina-s2` with the OKF Structured Concept Profile, draft 0.1: the map `x-okf-scp` at the root (profile, language) and on every concept (concept id, revision). Nothing else is changed. Pages whose text is the same in both manuals carry the same concept id and revision; a page whose text differs for the Fina S2, if only in the name of the machine, is a concept of its own with an id of its own and the relation `variant-of` to its page of the Fina S1.

## 2026-12-08
* **Create**: operating manual of the Fina S2, a variant of the Fina S1 with a steam boiler in place of the thermoblock, made from the bundle `fina-s1`. Most pages are the same as there, with the name of the machine changed. Changed in content: [Parts of the machine](product/parts-of-the-machine.md), [Display and rotary knob](product/display-and-rotary-knob.md), [Switching on, standby and switching off](operation/switching-on-standby-and-off.md), [Frothing milk](operation/frothing-milk.md), [Dispensing hot water](operation/dispensing-hot-water.md), [Settings](operation/settings.md), [First use](setup/first-use.md), [Placing the machine](setup/placing-the-machine.md), [Descaling](cleaning-and-care/descaling.md), [Error messages](faults/error-messages.md), [Technical data](appendix/technical-data.md), [Transport and storage](appendix/transport-and-storage.md) and the [Glossary](appendix/glossary.md) (Dual-boiler machine and Steam boiler in place of Single-circuit machine and Thermoblock). The spare parts are those of the Fina S1.
