# Memory: the index and the search

## The index

- **Configuration and connection live on `globalThis`** (symbols
  `okfmono.index.config` and `okfmono.index`), so every bundle of a
  framework sees the same. Without a configuration `openIndex()` answers
  null: the error of `indexConfig()` is caught like a missing file.
- **Close before removing.** Windows keeps an open SQLite file; a test
  calls `closeIndex()` before it removes its directory.

## Semantic search (2026-12-14)

- **The model hub is not reachable from a cloud container** unless its
  environment allows `huggingface.co` with its download hosts. The files of
  multilingual E5 Small came from the npm package
  `dsh-plugin-discover-model` 0.1.0 of a third party, unpacked without
  running it. All five files have the digests of the profile. Lay them out
  as `<dir>/multilingual-e5-small/{config.json,…,onnx/model_quantized.onnx}`
  and run `OKF_TEST_MODELS=<dir> npx vitest run packages/okf-embeddings`.
- **`onnxruntime-node` requires its binding by a computed path.** The
  tracing of Next.js misses it. `outputFileTracingIncludes` in
  `next.config.ts` names `bin/napi-v3/linux/**`, and both packages stand in
  `serverExternalPackages`. Check the standalone output after an update.
- **The install script of the runtime stays off** (`.npmrc`, in the
  `Dockerfile` `ONNXRUNTIME_NODE_INSTALL_CUDA=skip`), otherwise it tries
  to fetch the CUDA libraries.
- **`sharp` comes along with Transformers.js** although no image is read.
- **Memory.** The server process peaked at about 1.3 GB while it encoded
  with batches of eight passages of up to 512 tokens. The batch is four
  since then, not measured again.
- **A restart reconciled for 138 seconds without encoding anything** on a
  server with the example library. The index is rebuilt at a start, its
  stamp is new, and every page was cut again, which counts its tokens.
  Counting the tokens of the example bundles alone takes about 20 seconds
  on a cloud machine. The store notes the hash of title and text of a page
  since then and `reconcile()` skips an unchanged page. Whether this
  explains the whole time on that server is not measured. Since
  2026-12-22 a restart without a change keeps the index and its stamp.

## 2026-12-24. Another embedding model

- A model is a profile in `profile.ts`. Take revision, size and SHA-256 from
  the files you ran. The API of the hub limits requests per address, the
  headers `x-repo-commit` and `x-linked-etag` of a file say the same.
- Look at `1_Pooling/config.json` of the original for the pooling. The
  graph of Arctic Embed has no `last_hidden_state` but `sentence_embedding`
  (`pooling: "own"`).
- Transformers.js 3.8.1 warns `Unknown model class "gte"` for Arctic Embed
  and loads it all the same.
- In a batch the vector of a text shifts with the other texts, to a cosine of
  0.985 for Arctic Embed and BGE-M3 and 0.998 for E5 Small. The dynamic
  quantization scales by the whole batch. Padding is not the cause: a
  copy of the text shifts nothing, another text of the same length does.
- `relatedFrom` belongs to the model: the cosines of Arctic Embed and BGE-M3
  lie far lower than those of E5.

## 2026-12-22. A lookup in the table `search` scans it

`bundle` and `page_id` are `UNINDEXED` in the FTS5 table `search`. Each
lookup therefore reads the table up to the page. `locationsOf()` and
`pageHits()` take all pages of an answer in one scan. Call them for the
pages an answer shows, never for every match of a filter.

## 2026-12-22. A prepared statement per page costs memory

`getPage()` prepares a statement at every call. A search by meaning asked
it for each of 5,000 pages, and the process grew by about 400 MB per
search in a test that ran one after the other, until the kernel stopped it. The
memory of a statement lies outside the heap of JavaScript. Read many pages
in one statement (`rankable()`, `listPageBriefs()`).

## 2026-12-22. `snippet()` costs more than the match

- `snippet()` reads and splits the text of a page. Call it for the hits an
  answer shows, in a second query.
- `MATCH ? AND rowid IN (...)` runs the whole query once per row. With
  `+rowid IN (...)` it runs once and calls `snippet()` only for these rows.
  For 5,000 rows and two short prefixes that took 0.6 s instead of 20 s.
- Both queries of a search run in one turn of the event loop. The library
  replaces the index in the same thread, so the row ids stay valid.

## 2026-12-22. Measuring the search

- `OKF_SEARCH_REPORT=1 npx vitest run tests/search-quality.test.ts` prints
  the counts and the misses. With `OKF_TEST_MODELS=<dir>` it measures the
  model too, in about 80 seconds, most of it for the vectors.
- The questions were compared in three ways of adding other forms of a
  word. Adding them to the query for any word made whole questions worse:
  a rare form weighs more in bm25 than the word that was typed.
- A misspelling from the questions must not stand in a page of `manuals/`:
  the word is then found and no longer corrected.
- A temporary table `fts5vocab(main, search, row)` works on the read-only
  connection of the index. Reading some 60,000 words took about 50 ms.

## Slow index builds in Vitest (2026-12-14)

A test that builds the index of several bundles can pass 5 seconds on a
CI runner (the default timeout of Vitest), although it takes 2 locally.
Give such a test its own timeout (`30_000`), as `tests/examples.test.ts`
does for the five bundles with the profile.
