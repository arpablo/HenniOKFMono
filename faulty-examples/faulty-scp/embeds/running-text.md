---
type: Reference
title: Embed in running text
description: A link with the title embed that does not stand alone in its paragraph.
tags: [embeds]
x-okf-scp:
  id: urn:example:faulty-scp:embed-running-text
  revision: 1
generated: { by: claude-code/2.1.345, at: "2026-12-11T12:00:00Z" }
---

The link in this sentence, [Part to embed](part.md "embed"), has the title
of an embed but stands in running text. It stays a link, and the reader
should report `embed-inline`.
