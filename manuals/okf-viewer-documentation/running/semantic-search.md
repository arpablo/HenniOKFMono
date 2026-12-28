---
type: Guide
title: Switching on the semantic search
description: How the search finds pages by meaning, what it costs the server, and how to choose the model.
tags: [search, semantic, embeddings]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What it changes

Without it, the [search](../reading/searching.md) finds pages by their words.
With the semantic search, readers and agents also find pages close in meaning,
in other words and in another language. Below the text of a page,
**Related pages** names up to three pages of the same bundle that are close in
meaning. You can [switch the related pages off](extensions.md) and
keep the search.

A small embedding model does the work on the server of the viewer. No text
leaves it, and the viewer writes no answers itself.

# Switching it on

The semantic search is off until the admin sets one variable.

| Variable | Effect |
| --- | --- |
| `OKF_EMBEDDING_MODEL=multilingual-e5-small` | switches it on with this model, or with another one from the list below |
| `OKF_EMBEDDING_DOWNLOAD=false` | forbids the download; the files of the model must then lie in `models/<name of the model>/` of the data directory |

At the first start the viewer fetches the model from `huggingface.co` and
checks its files. It then computes the vectors of every page in the
background. After a change of the library it computes only the pages that
changed. The page
[Status](status.md) shows whether the search is on, which library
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
has measured yet on a small server. On a cloud machine the container
took about 1 GB of memory once the vectors were there. A small library with good tags often
does fine without it.

# Switching it off

Remove the variable and start the viewer again. You may then delete the
folders `models/` and `semantic/` of the
[data directory](../reference/data-directory.md).
