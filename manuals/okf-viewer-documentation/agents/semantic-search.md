---
type: Guide
title: The semantic search
description: How the search finds pages by meaning, for agents and for readers, and how an admin switches it on and chooses the model.
tags: [agents, search, semantic, embeddings]
generated: { by: claude-code/2.1.353, at: "2026-12-27T16:30:00Z" }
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

The admin chooses one of three models. Each runs on the server of the
viewer, and no text leaves it.

# For readers

The search page uses the same model as the agents. Pages that hold every word stay in
front, in their order. When they do not fill the first page of hits, up to
ten pages close in meaning follow, mixed with those that hold some of the
words. Visibility and filters hold for them as well.

Below the text of a page, **Related pages** names up to three pages of the
same bundle that are close in meaning. It leaves out the pages the text
links to, the previous and the next page, maps, deprecated pages, and
copies or translations of the same concept. When no page is close enough,
nothing stands there.

An agent gets the same pages from `read_page`, under `related`
([The tools](tools.md#related-pages)). The admin can
[switch the related pages off](../admins/extensions.md) and keep the search.

# Switching it on

The semantic search is off until the admin sets one variable.

| Variable | Effect |
| --- | --- |
| `OKF_EMBEDDING_MODEL=multilingual-e5-small` | switches it on with this model, or with another one from the list below |
| `OKF_EMBEDDING_DOWNLOAD=false` | forbids the download; the files of the model must then lie in `models/<name of the model>/` of the data directory |

At the first start the viewer fetches the model, about 135 MB, and computes
the vectors of every page in the background. The page
[Status](../admins/status.md) shows whether the search is on, which library
and model it uses and how far it is. Until it is ready, agents and readers find by words alone.

# Choosing the model

We measured the three models with 60 searches over 727 pages, on one
computer with four cores.

| Model | Download | Right page among the first five, within the bundle | In the whole library | Time for the vectors |
| --- | ---: | ---: | ---: | ---: |
| `multilingual-e5-small` | 135 MB | 56 | 52 | 134 s |
| `snowflake-arctic-embed-m-v2.0` | 328 MB | 58 | 53 | 152 s |
| `bge-m3` | 587 MB | 57 | 54 | 243 s |

The differences are small. Start with `multilingual-e5-small`. Try another
one when your readers miss pages that are there. Each needed about 1.3 to
1.6 GB of memory while it computed the vectors.

For another model change `OKF_EMBEDDING_MODEL` and start the viewer again.
It fetches the new model and computes every vector anew. The search goes by
words until that is done. The files of the old model stay in `models/` of
the data directory, and you may delete them. A name the viewer does not
know switches nothing on, and the page **Status** then lists the names it
knows.

# Is it worth it?

On 34 test questions, each within its own bundle, the right page landed
in the first five for 28 questions with the semantic search and for 23
with words alone. For the search page we measured 60 other searches in
English and German, with mistyped words, synonyms and another language than
the bundle. With `multilingual-e5-small` a right page was among the first five for 56
of them, and for 42 without a model. It costs memory and time on the server, which nobody
has measured yet on a small server. A small library with good tags often
does fine without it.
