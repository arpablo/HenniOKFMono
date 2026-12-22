---
type: Reference
title: okf-embeddings
description: A search by meaning with a language model that runs on your own computer.
tags: [packages, reference, search, embeddings]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-embeddings` finds pages by what they mean, also when the words
differ. The tutorial does not use it, since the search by words is enough
for a small wiki.

# Modules

| Module | What it gives |
| --- | --- |
| `service` | `createSemantic()` gives one object that fetches the model, keeps its data in line with the index and ranks a query. |
| `profile` | `profileByName()` gives the settings of a model. |
| `models` | `ensureModelFiles()` fetches the files of a model once. |

# Good to know

- The model is fetched from the internet at the first use and then stays on
  the computer.
- It needs much more memory than the rest of the application. The OKF
  Viewer leaves it off until somebody turns it on.
- `createSemantic()` never throws. Look at its state when no result comes.
