---
okf_version: "0.3"
title: Faulty SCP bundle
description: A bundle that breaks the rules of the OKF Structured Concept Profile on purpose, so that every finding of the profile can be seen and checked. Each page names the findings it should raise.
license: CC-BY-4.0
x-okf-scp:
  profile: "0.9"
  lang: en
  id: urn:example:faulty-scp:root
  colour: blue
---

This bundle is broken on purpose. It follows OKF 0.3 but breaks the rules
of the OKF Structured Concept Profile. Each page says which findings the
reader should report for it.

The root declares `profile: "0.9"`, which raises `scp-version-unknown`.
Its `id` raises `scp-id-outside`, because the root is no concept, and its
key `colour` raises `scp-key-unknown`.

The bundles `faulty-scp-copy` and `faulty-scp-root` show the findings
that need a second bundle or a root that cannot be read.

* [Identity](identity/index.md) - Ids, revisions and languages that cannot be read, and the retired key role.
* [Maps](maps/index.md) - Maps without structure, with entries that lead nowhere, and maps in a cycle.
* [Hazards](hazards/index.md) - Hazards without a level, with a missing image, and a relation to a page that is no hazard.
* [Embeds](embeds/index.md) - Embeds in running text, of pages and sections that cannot be embedded, in a cycle, too deep and in another language.
* [Vocabulary](vocabulary/index.md) - Definitions of a type and a tag with an alias that is taken and aliases that are no list, and a rule that cannot be applied.
* [Relations](relations/index.md) - Relations that cannot be read, are unknown, lead nowhere or go in a cycle.
* [Copies and translations](copies/index.md) - A concept that reads differently in another bundle, and a translation behind its concept.
