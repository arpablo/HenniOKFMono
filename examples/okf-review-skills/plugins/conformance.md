---
type: OKF-Plugin
title: Conformance checks
description: The two skills that check a bundle against OKF 0.3 and against the OKF Structured Concept Profile.
tags: [plugin, conformance, okf, profile]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:45:00Z" }
x-okf-scp:
  id: urn:uuid:83fb04fe-2f9a-4703-b1a2-257d73f3261b
  revision: 2
  relations:
    contains:
      - ../skills/check-okf-bundle.md
      - ../skills/check-scp-bundle.md
---

# Conformance checks

This plugin holds the two skills that compare a bundle with a written
specification.

* [Check a bundle against OKF](../skills/check-okf-bundle.md) reads the
  files against the rules of OKF 0.3.
* [Check a bundle against the Structured Concept Profile](../skills/check-scp-bundle.md)
  reads the block `x-okf-scp` of the root and of every concept.

The other two skills of this bundle are left out on purpose, and so this
page does not link them. A plugin holds every skill its page links. "Check
a bundle against the writing rules" judges prose, not conformance, and
"Write or extend an OKF bundle" writes pages. Whoever wants all four takes the plugin of the bundle as a whole
([Loading the plugins into an agent](../guide/loading-the-plugins.md)).
