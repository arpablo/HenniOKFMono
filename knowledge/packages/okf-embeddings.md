---
type: Package
title: "@okfmono/okf-embeddings"
description: Local text embeddings for a semantic search over the pages of bundles; a model profile, the encoder on Transformers.js, the passages of a page, the vector store in SQLite, the reconciliation with an index, the ranking and the service that ties them together.
tags: [package, embeddings, semantic-search, sqlite, onnx]
generated: { by: claude-code/2.1.345, at: "2026-12-14T12:50:00Z" }
---

# What it is for

`@okfmono/okf-embeddings` lets an application rank pages by meaning and
not only by their words. It turns the text of every page into vectors with
a model that runs on the same machine, keeps the vectors in one SQLite
file and compares a query with them. It imports no other package of the
workspace: the application hands it the pages and takes the ranking. It
generates no text and calls no service. Decision 84.

Without a model nothing of it runs. The viewer imports the package only
when `OKF_EMBEDDING_MODEL` names a profile
([OKF Viewer](../apps/bundle-viewer.md)).

# Module `profile`

A profile is everything the code knows about a model, so another model is
another profile and no other code.

| Export | What |
| --- | --- |
| `EmbeddingProfile` | `id`, the repository `source` and its `revision` on the model hub, the model it was exported from, the `files` with size and SHA-256, the file of the graph, `dimensions`, `maxTokens`, `pooling` (`mean`), `queryPrefix` and `passagePrefix` |
| `E5_SMALL` | multilingual E5 Small as the quantized ONNX export, 384 dimensions, 512 tokens, the prefixes `query: ` and `passage: ` |
| `PROFILES`, `profileByName()` | the shipped profiles by name; null for any other name |
| `fingerprint()` | the SHA-256 of the profile and of `SPLITTER_VERSION`. Vectors are stored under it and never compared with a query of another fingerprint |

# Module `encoder`

| Export | What |
| --- | --- |
| `Encoder` | `encodeQuery()`, `encodePassages()` and `countTokens()`, with `dimensions` and `maxTokens`. Every vector has the length one, so a dot product is the cosine |
| `checkVector()`, `BadVector` | a vector must have the right length, finite numbers and the length one before it is stored |
| `normalize()` | scales a vector to the length one |
| `fakeEncoder()` | an encoder without a model for tests: words are hashed into the vector, so texts that share words lie close and every machine gives the same result |

# Module `transformers-encoder`

`transformersEncoder(profile, directory)` loads the model of a profile
with Transformers.js and ONNX Runtime for Node from
`<directory>/<profile id>/`. The library is imported only inside this
function. Remote files are switched off, so a start without network
works. It pools the token vectors by the mean over the tokens that are no
padding, runs one batch at a time and uses two threads of the runtime by
default. The runtime computes outside the thread of JavaScript, so the
server keeps answering.

# Module `models`

`ensureModelFiles(profile, directory, { download })` makes sure every file
of the profile lies in `<directory>/<profile id>/` with the size and the
SHA-256 the profile names. A missing or wrong file is fetched from the
revision of the profile on `MODEL_HUB`, written beside its place, checked
and only then renamed. A file that is longer than the profile says is
cut off. With `download: false` nothing is fetched. Failures are a
`ModelUnavailable`.

# Module `passages`

`passagesOf(page, encoder)` gives the pieces of a page that are encoded.
A page that fits the model is one passage. A longer one is cut at the ends
of paragraphs and sentences, and a sentence longer than the model takes
at words. Every passage carries the title in front, its `ordinal`, the
offset `start` of its text in the page and the SHA-256 of its input.

# Module `store`

`openStore(file, fingerprint, dimensions)` opens the SQLite file of the
vectors. The table `passage` holds fingerprint, bundle, page, ordinal,
start, the hash of the input and the vector as little-endian Float32. The
table `state` says for a fingerprint which index the vectors match
(`index_stamp`) and whether they are complete. The table `page` holds for
a page the hash of the title and text its passages were cut from. A page
stored before that table existed has no row. The file is derived data:
deleting it costs a rebuild.

| Method | What |
| --- | --- |
| `vectorOf(hash)` | the vector an input already has, on whatever page |
| `hashesOf()`, `replacePage()` | the passages stored for a page, and putting new ones in their place in one transaction, with the hash of the text |
| `textHashOf()`, `setTextHash()` | the hash of the text the stored passages of a page were cut from, and noting it for a page whose passages stay |
| `prune()`, `dropOthers()` | removes pages that are gone, and the vectors of every other fingerprint |
| `setState()`, `state()`, `pages()` | the state and the number of pages with vectors |
| `matrix()` | every vector of the fingerprint in one array, for the scan of a query |

# Module `reconcile`

`reconcile()` brings the vectors in line with the pages of an index. A
page whose title and text are those its passages were cut from is skipped
without cutting it again, since counting tokens costs most of the time of
a run that encodes nothing. A page without a noted hash is cut once and
its hash is noted. A passage whose input already has a vector takes it, so a refresh without
changes encodes nothing and a renamed bundle encodes nothing either.
Missing passages go to the encoder four at a time, with a pause between
batches. Each page is written in one transaction. `cancelled` stops the
run, the state then stays incomplete and the next run goes on. At the end
the pages that are gone are removed and the state is complete.

# Module `rank`

| Export | What |
| --- | --- |
| `rankSemantic()` | the dot product of a query with every vector whose page is allowed, a page counting with its best passage, the closest first, ties by bundle and page. The scan is exact |
| `fuse()`, `RRF_K` | reciprocal rank fusion: a key gets `1 / (60 + rank)` from each list that holds it |

# Module `service`

`createSemantic(options)` is what an application holds. It takes the
profile, the directory of the models, the file of the vectors, whether it
may fetch, and a function `index()` that gives the pages of the index in
use with a stamp that names it.

| Method | What |
| --- | --- |
| `schedule()` | reconciles in the background. A call while one runs is remembered and runs afterwards, and stops the one that runs |
| `rank(query, allowed, limit)` | the closest pages, or null while the vectors do not match the index in use, the model is not there or the encoder does not answer within five seconds |
| `status()` | the model, the state `indexing`, `ready` or `unavailable`, the pages with vectors and of the index, and what failed without a path of the server |
| `idle()`, `close()` | waits for the reconciliation, and closes the store |

It never throws at a caller. Whatever fails becomes the state
`unavailable`, and the next `schedule()` tries again.

# Measured

With multilingual E5 Small on a cloud machine with four cores, 805 pages
of the example library became 1,163 passages. 867 were encoded in 162
seconds and the others took the vector of an identical text. The server
process peaked at about 1.3 GB. A query took about 6 ms to encode and
scan. The scores of the model lie close together: questions without an
answer scored 0.79 to 0.82 and questions with one from 0.76, so no cutoff
separates them and the ranking always returns its closest pages.

# Tests

`packages/okf-embeddings/test/embeddings.test.ts` runs without a model.
`test/model.test.ts` runs the real model and only where `OKF_TEST_MODELS`
names a directory with its files ([Tests](../reference/testing.md)).
