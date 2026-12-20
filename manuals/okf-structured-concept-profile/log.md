# Update Log

## 2026-12-20
* **Update**: the bundle has a cover image, a photo on [its start page](index.md).

## 2026-12-11
* **Update**: [Relations](rules/relations.md) gains the relation `has-hazard` with the inverse `hazard-of`. It joins a concept with a hazard, a concept of the type `OKF-Hazard`. A hazard is not inherited through `contains`, and a target of another type raises `scp-hazard-target`. [Consumers](rules/consumers.md) follows.
* **Update**: draft 0.2. The key `role` is retired, and maps, skills and plugins are no part of the profile. Their `type` marks them (`OKF-Map`, `OKF-Skill`, `OKF-Plugin`), in a bundle with or without the profile. A reader reports `scp-role-retired` for a page that still writes the key. The pages "Maps" and "Skills and plugins" moved to the bundle "Extension types of the OKF Viewer" and keep their concept ids. [Overview](overview.md), [Consumers](rules/consumers.md), [Relations](rules/relations.md), [Declaring the profile](rules/declaration.md), [Examples](examples.md) and [Open questions](open-questions.md) follow.

## 2026-12-10
* **Create**: Skills and plugins: the roles `skill` and `plugin` in `x-okf-scp`. A plugin names its skills with `contains`, a skill may stand in several plugins, and each has its own revision. Maps, [Overview](overview.md) and [Open questions](open-questions.md) follow.

## 2026-12-09
* **Update**: copies of a concept in several bundles: the same revision means the same text, else the warning `scp-revision-diverged` ([Concept id](rules/concept-id.md), [Consumers](rules/consumers.md)); among equal revisions the copy of the bundle the reader comes from; records stay with their bundle, and the other copies show how many there are ([Open questions](open-questions.md)).
* **Update**: [Open questions](open-questions.md): that `contains` and maps are independent is decided.
* **Create**: [Relations](rules/relations.md): `x-okf-scp.relations`, classified links from a vocabulary of five types with derived inverses, targets as paths or URNs, `supersedes` in step with `superseded_by` of OKF; `contains` independent of maps. [Overview](overview.md), [Consumers](rules/consumers.md) and [Open questions](open-questions.md) follow.
* **Create**: Maps: a concept marked with `role: map` in `x-okf-scp`, of any type, that holds the structure of the content of a bundle as a nested list of links; a bundle may hold several. [Overview](overview.md), [Consumers](rules/consumers.md) and [Open questions](open-questions.md) follow.

## 2026-12-08
* **Update**: the map of the profile is named `x-okf-scp` in place of `x-scp`, in two parts as OKF names extension keys. Every page follows, at a revision one higher.
* **Update**: every key of the profile lies in one map under the extension key `x-scp` in place of flat keys `x-scp-...`; [Declaring the profile](rules/declaration.md) describes the map, [Consumers](rules/consumers.md) gains `scp-not-mapping` and `scp-key-unknown`. Every page follows, at a revision one higher.
* **Update**: the [concept id](rules/concept-id.md) is a URN of any namespace, such as `urn:uuid:...`, and so unique across bundles; parallel bundles of a translation need no key of their own, `x-scp-bundle-id` is gone ([Language](rules/language.md), [Declaring the profile](rules/declaration.md), [Consumers](rules/consumers.md), [Overview](overview.md), [Examples](examples.md), [Open questions](open-questions.md)). The pages of this bundle got URNs in place of their earlier ids; a bundle that is no draft would never change an id. Each changed page is at revision 3.
* **Update**: the answers of the user. The [concept id](rules/concept-id.md) is optional and a missing one is no finding; translations are also possible as parallel bundles, related by the new root key `x-scp-bundle-id` ([Language](rules/language.md), [Declaring the profile](rules/declaration.md), [Consumers](rules/consumers.md), [Examples](examples.md)); the [revision](rules/revision.md) is raised for changes of meaning only, such as a new variant. Each changed page is at revision 2.
* **Create**: draft 0.1 of the OKF Structured Concept Profile: [Overview](overview.md), the [Rules](rules/index.md) with [Declaring the profile](rules/declaration.md), [Concept id](rules/concept-id.md), [Revision number](rules/revision.md), [Language](rules/language.md) and [Consumers](rules/consumers.md), [Examples](examples.md) and [Open questions](open-questions.md).
