---
type: Guide
title: The semantic search
description: How the search of an agent finds pages by meaning, and how an admin switches it on.
tags: [agents, search, semantic, embeddings]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# Words are not meaning

Agents like to ask whole questions, often in other words than the page
uses. The tool `search` copes with that in two steps.

1. **Any word.** When too few pages contain every word, pages that contain
   some of the words follow. Small words such as "how" and "the" in
   English and German do not count. The result names the mode, all-words
   or any-word.
2. **Meaning.** With the semantic search switched on, `search` also asks a
   small embedding model which passages come closest in meaning, also
   across languages. Reciprocal rank fusion merges both rankings, and the
   result names the mode `hybrid`.

The model is multilingual E5 Small. It runs on the server of the viewer,
and no text leaves it. The search page for people searches by words only.

# Switching it on

The semantic search is off until the admin sets one variable.

| Variable | Effect |
| --- | --- |
| `OKF_EMBEDDING_MODEL=multilingual-e5-small` | switches it on with this model |
| `OKF_EMBEDDING_DOWNLOAD=false` | forbids the download; the files of the model must then lie in `models/multilingual-e5-small/` of the data directory |

At the first start the viewer fetches the model, about 135 MB, and computes
the vectors of every page in the background. The page **Settings** shows
how far it is. Until it is ready, `search` finds by words alone.

# Is it worth it?

On 34 test questions, each within its own bundle, the right page landed
in the first five for 28 questions with the semantic search and for 23
with words alone. It costs memory and time on the server, which nobody
has measured yet on a small server. A small library with good tags often
does fine without it.
