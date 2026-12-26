---
type: Guide
title: The semantic search
description: How the OKF Viewer lets agents and readers search by meaning with a small embedding model on its own server, and how an admin switches it on.
tags: [search, semantic, embeddings, rag, mcp]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# Words and meaning

The normal search finds pages by their words. The semantic search finds
pages by what they mean. Ask about removing limescale, and it also finds
the page that only says descaling. Ask in German, and it finds the English
page.

# How it works

An embedding model turns text into a list of numbers that describes its
meaning. The viewer cuts every page into passages that fit the model,
with the title of the page in front, and stores the numbers of every
passage. A question goes through the same model, and the passages closest
to it win.

The model is multilingual E5 Small. It runs on the server of the viewer.
No text goes to an outside service.

# Two rankings, one list

The tool `search` of the [MCP server](mcp.md) asks both searches. The
search by words gives one ranking, the search by meaning another.
Reciprocal rank fusion merges them, so a page that ranks well in both
comes first. The result then names the mode `hybrid`.

The search page for people uses the same model. Pages that hold every word
stay in front there, and up to ten pages close in meaning follow when there
are few of them.

# Switching it on

It is off until the admin sets one variable.

| Setting | Effect |
| --- | --- |
| `OKF_EMBEDDING_MODEL=multilingual-e5-small` | switches the semantic search on with this model |
| `OKF_EMBEDDING_DOWNLOAD=false` | forbids the download, the files must then lie in `models/multilingual-e5-small/` of the data directory |

The viewer fetches the model at its first start and computes the vectors
in the background. The settings page shows how far it is. Until it is
ready, both searches use the words alone.

Back to [part 5](../agents-and-search.md).
