---
type: Reference
title: Embed of a section that is not there
description: An embed that names a heading its target does not have.
tags: [embeds]
x-okf-scp:
  id: urn:example:faulty-scp:embed-no-section
  revision: 1
generated: { by: claude-code/2.1.345, at: "2026-12-11T12:00:00Z" }
---

The embed below names the section `care`, which the page it leads to does
not have. It stays a link, and the reader should report `embed-section`.

[Part to embed](part.md#care "embed")
