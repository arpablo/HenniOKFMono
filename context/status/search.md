# Status: Index and search

What exists and since when, on the index and its build, the search page, suggestions, search by meaning.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2026-12-24: three embedding models to choose from

`OKF_EMBEDDING_MODEL` takes `snowflake-arctic-embed-m-v2.0` and `bge-m3`
beside `multilingual-e5-small`. The 60 questions, 727 pages, one machine
with four cores and two threads per model, two models at a time:

| Model | Download | Right page among the first five, within the bundle | In the whole library | Time for the vectors |
| --- | ---: | ---: | ---: | ---: |
| `multilingual-e5-small` | 135 MB | 56 | 52 | 134 s |
| `snowflake-arctic-embed-m-v2.0` | 328 MB | 58 | 53 | 152 s |
| `bge-m3` | 587 MB | 57 | 54 | 243 s |

Decision 137, determination KC. Not measured: the two on the VPS.

## 2026-12-22: the first MCP search after a restart goes by meaning too

The first `search` over MCP after a restart said `indexing` and went by
words only, however long the model had been ready. The state read a copy
that each route had to fill first. It now lies with the shared service in
`src/lib/semantic.ts` of the viewer. Until the model is loaded, the search
still goes by words.

## 2026-12-22: only the changed bundles are read again

A new index takes over the rows of every bundle whose files did not change
(`reuse.ts` in `packages/okf-index/src/`, schema 6). With one page changed
in a synthetic library of four bundles with 5,000 pages each, the new index
was in use after 12.2 s instead of 39.3 s (one machine, one run each).
"Read now" still reads every bundle, `POST /sync` does not. Priority 4 of
`Optimierungen.md` is done, determination JF.

## 2026-12-22: MCP searches with tags without reading every hit

Tags are a filter of the full-text search (`SearchFilter.tags`), the
ranking by meaning asks for its pages in one statement, and a search
without words reads only the columns it filters by. A search over MCP for a
word on all 5,000 pages of a synthetic bundle, with a tag on every page,
took 38 instead of 455 ms, and 73 instead of 1,674 ms with a stand-in for
the ranking by meaning (one machine). Priority 2 of `Optimierungen.md` is
done, determination JB. Not measured: the model on the VPS.

## 2026-12-22: related pages below the text of a page

With `OKF_EMBEDDING_MODEL` a concept names up to three related pages of its
bundle between its text and "Previous" and "Next" (`relatedPages()` in the
viewer, `rankRelated()` in `@okfmono/okf-embeddings`, `RelatedPages` in
`@okfmono/okf-react`). Decision 117, determination JC. The browser tests run without a
model and do not see them.

## 2026-12-22: a restart keeps a valid index

The index notes what it was built from (`origin.ts` in
`packages/okf-index/src/`). The first reading after a start compares it
and goes on with the index of the run before when nothing changed. With a
synthetic library of 50,000 pages the first answer after a restart came
after 2.2 s instead of 118 s, with 5,000 pages after 1.3 s instead of
12.4 s (one machine, one run each). `npm run load` measures it. Second step
of priority 4 of `Optimierungen.md`, determination JA.

## 2026-12-22: the search for readers finds more

`tests/search-questions.ts` holds 60 searches in English and German with the
pages that answer them, and `tests/search-quality.test.ts` measures how
often one is among the first five hits. The search page and `/api/search`
correct a word that stands on no page (`words.ts` in
`packages/okf-index/src/`) and, with `OKF_EMBEDDING_MODEL`, add pages close
in meaning (`closePages()` in the viewer).

| Right page among the first five, of 60 | Before | Corrected words | With the model too |
| --- | ---: | ---: | ---: |
| Within the bundle | 34 | 42 | 56 |
| In the whole library | 36 | 44 | 52 |

Priority 6 of `Optimierungen.md`, decision 115, determinations IW and IX.
Open: related pages on a reading page. Not measured: the model on the VPS.

## 2026-12-22: a broad search with less work

The full-text search reads the location and the excerpt only of the hits it
returns (`search.ts` in `packages/okf-index/src/`), and `countHits()` counts
for the wider ways of an empty search page. A search for a word on all
5,000 pages of a synthetic bundle took 41 instead of 168 ms (one machine).
Priority 5 of `Optimierungen.md`, decision 115, determination IR.

## 2026-12-22: the index is built in the background

A worker thread builds the index (`index-builder.ts` and `index-worker.ts`
in `apps/bundle-viewer/src/lib/`). Readers get the last version until the
new one is in place, and wait at most half a second for a look at the
sources. The index, the sources and the state change together. An action
of the admin and "Read now" wait for the new version. During the rebuild
of a synthetic bundle of 5,000 pages the longest request for a reading page
took 1.3 s instead of 7.9 s (one machine). First step of priority 4 of
`Optimierungen.md`, decision 115, determination IQ.

## 2026-12-15: search results that can be told apart (U3 of the plan)

A hit of the search page leads with its title and names language,
bundle and trust in one line. Place, type and path stand behind "Place
and type". The button "Filter" and the filters set share a line, and
the introduction stands only without a query. Determination HC. The
screenshots of the search page in the manuals still show the old hit.
`npm run check` 631 tests, browser tests 109.

## 2026-12-14: the search of a reader answers whole questions

The search page and `/api/search` let the pages that hold some of the
words follow when fewer than one page of hits holds every word, and the
search page says so in a line above the hits. The suggestions are
unchanged. Decision 84.

## 2026-12-14: semantic search over MCP

`@okfmono/okf-embeddings` ranks pages by meaning with a local embedding
model, multilingual E5 Small. The MCP tool `search` mixes that ranking
into the full-text search by reciprocal rank fusion and reports the mode
`hybrid`. The viewer switches it on with `OKF_EMBEDDING_MODEL`, fetches
the model at the first start, computes the vectors in the background and
shows the state on `/settings`. Off by default. Decision 84,
determinations GW to GZ.

Measured with the real model on the 34 questions of the retrieval
proposal, each within its one bundle, top five: the fusion finds 18 of 19
development questions (16 by words alone) and 10 of 10 held-out ones (7
by words alone). The one miss is a literal concept id. Not measured: the
memory and the time on the VPS, and a library much larger than 800 pages.

## 2026-12-07: suggestions in the search field

- **`@okfmono/okf-react`:** `search-field` with `SearchField`, a combobox
  in the header that suggests up to eight titles while typing; without
  JavaScript a plain form to the search page.
- **The bundle viewer:** `/api/search` gives the search as JSON and, with
  `suggest=1`, the suggestions; the header uses `SearchField`
  (determinations BS and BT).
