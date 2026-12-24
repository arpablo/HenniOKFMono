# Decisions: Index and search

Decisions and determinations on the index and its build, the search page, suggestions, search by meaning.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

20. **Determinations BS to CC confirmed** (2026-12-07): the search field
    with suggestions and `/api/search`, and the style variants, as they
    stand below under "Determined by Claude, confirmed".
39. **The search on folders and bundles** (2026-12-08): a search can be
    limited to folders and/or bundles, the other filters stay, as
    elegantly as possible in the interface; the choice already in the
    search field. Folders stay as they are: only the application assigns
    bundles to folders, a bundle may stand in several. Determination EF.
45. **The search page** (2026-12-08), the second step of the suggestions
    of decision 43: right below the field where the search looks and how
    many hits there are; the filters set as chips that can be removed;
    type, status, trust and review behind one button "Filter"; with no
    hit first an action that widens where the search looks and keeps the
    words. Determination EN.
84. **Semantic retrieval, built in the slim form** (2026-12-14): the
    user asked for an own proposal in place of the first one for
    retrieval over MCP, with other embedding models usable later through
    the configuration and without a switch in the interface, and then
    answered its four open questions one by one. The files of the model
    are fetched at the first start and not baked into the image. The
    search of a reader answers whole questions too, as the MCP tool does
    since determination GU. The settings show one line with the state of
    the semantic search, read only. The semantic search is built without
    a threshold: the comparison with the lexical search is run for
    information and does not decide the build. The proposal is
    `context/rag-slim-proposal.md` on the branch `docs/rag-proposal`.
117. **Related pages stand below the text of a page** (2026-12-22). The
    user chose this place over the panel "Page details" and over leaving
    them out. Details in determination JC.
137. **More embedding models inside the viewer** (2026-12-24). The user
    wants further models like multilingual E5 Small, chosen with the
    variable, and no connection to a service such as Ollama.
    Determination KC.

## Determined by Claude, confirmed

On 2026-12-06:

- **D. The index is configured, not tied to an environment.**
  `configureIndex()` names the index file, where a bundle lies and,
  optionally, the addresses of pages, media and bundle pages; the defaults
  are those of `@okfmono/okf/addresses`. The views of a reading page
  (`view.ts`) belong to the index package and define their own types of
  the table of contents.
- **R. `pageLink()` and `pageNavigation()` in `@okfmono/okf-index/view`**
  give a page as title and address and the navigation of a page (bundle,
  trail without the page itself, previous and next in the order of the
  outline, the position).
- **BS. The search field with suggestions stays in the header as a
  field**, as it was here, and gets the behaviour of the field with
  suggestions it is ported from: up to eight titles after 150 ms, the
  arrow keys, Enter, Escape, a click outside. It does not become a
  magnifier that opens a panel. An option holds no link (axe:
  nested-interactive); a click on it opens the page.
- **BT. `/api/search`** gives the search as JSON as
  well, not only the suggestions (`suggest=1`), as the route it is ported
  from does; open to everyone, messages in English.

On 2026-12-08, confirmed with decision 41:

- **EF. "Search in"** (decision 39): the choice is any number of folders
  (each with its subfolders) and bundles, as `folder` and `bundle` in the
  address, repeated; none means every bundle, several look in all of them
  together. It stands as chips with a cross and "Choose", a list with
  boxes, under the field of the header (on a page of a bundle that bundle
  chosen at first, on a folder page that folder) and on the search page,
  where a change sends the form at once and each bundle shows its hits.
  It replaces the box "Search only this bundle" and the row of bundles of
  the search page (`BundleFilter` stays in the package). The counts per
  bundle of `search()` now come before the set of bundles, so that they
  show every bundle. The suggestions keep to the same choice. An unknown
  folder answers 404 at `/api/search`, as before.

On 2026-12-08, confirmed with decision 46:

- **EN. The search page** (decision 45): the order is the field, "Search
  in", the count with where it looked ("12 results in Machines and Lamp
  Manual", "all bundles" without a choice, the names joined as a list of
  the language), the chips of the filters set, then "Filter". "Filter" is
  a `details` without script, closed at first, named "Filter (n)" with n
  filters set, its fields sent by "Apply" or by "Search". A chip is a
  link to the same search without that filter, from the first page; with
  more than one filter "Remove all filters" stands beside them. With no
  hit two ways are offered, each with the number of its hits and only
  where that number is above 0: "Search all bundles" (without `folder`
  and `bundle`, with the filters) where a choice is made, "Search without
  filters" (with the choice) where filters are set; the first one stands
  out as the main action. Each costs one more search of the index, only
  after no hit.

## Determined by Claude, unconfirmed

- **GV. One mode for every page of a result** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). Whether the pages with some of the words follow is
  decided by the limit alone and not by the offset, so that the second
  page of a search does not count other hits than the first. The search
  page says in a line above the hits when such pages follow. The
  suggestions while typing keep to every word, since they complete a
  title.
- **GW. Embeddings in the server process, without a worker**
  (decision 84, 2026-12-14, confirmed by the user on 2026-12-15). The
  proposal named a worker
  thread. ONNX Runtime for Node computes outside the thread of
  JavaScript, so the encoder runs in the server process, one batch at a
  time with two threads. A reading page was served while 867 passages
  were encoded. The encoder stays behind the interface `Encoder`, so a
  child process can take its place if a server shows that it is needed.
- **GX. Transformers.js 3.8.1, pinned** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The version the comparison of the retrieval proposal ran
  with, with `onnxruntime-node` 1.21. The profile of multilingual E5 Small
  takes revision, sizes and digests from the files of that comparison,
  the export `Xenova/multilingual-e5-small`. Its repository carries no
  licence file of its own. The model it was exported from is under the
  MIT licence. The viewer ships no weights and fetches them from the hub.
- **GY. No cutoff for the semantic ranking** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The scores of E5 Small lie too close together: questions
  without an answer scored 0.79 to 0.82, questions with one from 0.76. So
  the ranking always returns its closest pages, the description of the
  tool says that an excerpt is text of a source, and the agent judges.
- **GZ. The package imports no other package** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The proposal let `@okfmono/okf-embeddings` read the index.
  It takes the pages from the application instead, which reads them with
  `searchDocuments()` and names the index with `indexStamp()`. The MCP
  server takes the ranking as the option `semantic` and knows no model.
  A change of the model is a change of `OKF_EMBEDDING_MODEL` and a
  restart: the search is lexical until the vectors of the new fingerprint
  are complete, then the old ones are deleted. Phase 2 of the proposal,
  more profiles, a profile file and an embedding service, is not built.
- **HC. A hit leads with its title** (plan U3, 2026-12-15, confirmed by
  the user on 2026-12-15).
  A hit of the search page shows its title first, then one line with the
  content language, the bundle and the markers, then the excerpt of at
  most three lines. The place in the outline, the type and the path of
  the page stand behind the summary "Place and type". The plan asked for
  that. It stands open where two hits of the list share title, bundle
  and language, since only the path tells such hits apart, as in a
  bundle that holds two manuals. The button "Filter" and the chips of
  the filters set share one line above the count. The button keeps its
  number. The introduction of the page stands only without a query.
  After no hit under a filter the count adds that the filters set narrow
  the search. Ranking, paging, the suggestions, the parameters and the
  line of determination GV are unchanged. At 820 by 1180 pixels four
  whole hits for "espresso" fit, from three, and the first starts at
  y=344, from 388. On a phone two fit, from one.
- **IP. What a page reads, once per request** (2026-12-22, unconfirmed).
  Decision 115. The data lives in an object of the request and not in a
  cache across requests, so that visibility, comments and badges are always
  those of the visitor and of now. `BundleView` keeps the rows of the
  outline, not the tree, because MCP and hazards need no tree. The number
  of comments on embeds is not read while the reader sees the embeds as
  links, since it is not shown there. The start page of a bundle builds its
  contents from the same rows.
- **IQ. The index in a worker thread, readers keep the last version**
  (2026-12-22, unconfirmed). Decision 115. A request that is due waits at
  most 500 ms (`WAIT_MS`), so that a small library still shows a change at
  once, and a slow Git host holds nobody up for longer. In a large library
  the first visitor after a change therefore sees the version before it.
  Actions of the admin and "Read now" wait to the end, so that their page
  shows the change. A replaced fetched state stays for five minutes
  (`RETAIN_MS`) for requests that began with it. The first reading after a
  start is still waited for. The thread costs memory: its heap comes on top
  of that of the server.
- **IR. The search reads a match without its text** (2026-12-22,
  unconfirmed). Decision 115. `search()` first reads the columns that
  rank, filter and count every match, then the location and the excerpt of
  the hits it returns. The result stays the same, value for value. The
  wider ways of an empty search page use `countHits()`, which neither ranks
  nor reads a hit. The MCP search with tags still reads every hit, because
  the tags narrow the result after the search. The schema stays as it is.
- **IW. The search corrects a word that stands on no page** (2026-12-22,
  chosen by the user
  the same day, the details unconfirmed). Decision 115. The closest word of the index takes its
  place, one slip away, or two from ten letters on, with the same first
  letter, and the search page names both words. A word that is found, also
  as the start of another, is never changed. The words come from the FTS5
  vocabulary of the index, so the schema stays as it is, and only a word on
  a page the reader sees is taken, so that no hidden bundle shows through.
  Stemming was measured and left out: with it one more of 60 questions was
  answered within its bundle, and fewer whole questions in the library. No
  list of synonyms is kept, since the model covers them.
- **IX. Pages close in meaning for readers** (2026-12-22, chosen by the user
  the same day, the details unconfirmed).
  Decision 115. The search page and `/api/search` take the ranking that MCP
  has since decision 84, but in another order: pages with every word stay
  in front, and the ten closest pages (`CLOSE_PAGES`) follow, mixed by
  reciprocal rank fusion with those that hold any of the words. Ten,
  because the ranking has no threshold (GY) and 20 or 50 answered no
  more of the questions. They come only when the pages with every word are fewer than a
  page of hits. The numbers beside the bundles count the hits of the words
  alone, and the wider ways stay offered when no word is found. The filters
  are asked before the ranking chooses (`rankable()`). MCP is unchanged:
  it neither corrects words nor changes its order.
- **JA. The index of the run before stays in use after a restart**
  (2026-12-22, unconfirmed). Decision 115. The index carries its `origin`,
  a hash of everything it was built from: the build of the application, the
  extensions, the sources with their versions, where each bundle lies and
  the findings of fetching. The first reading after a start compares it
  (`storedBuild()`), checks the file for damage and builds anew on any
  difference. The build of the application is the id that `next build`
  writes, not the commit, because a local build has none. An update of
  the viewer therefore still builds anew, since its code may read a bundle
  in another way. The development server never reuses an index. A page
  changed without a change of its size and its time is not noticed, as
  while the viewer runs. "Read now" helps there, a restart no longer does.
  The findings of fetching count, so a start while a Git host is away builds
  anew once and again when the host is back. Not done: showing the
  old index after an update until the new one is ready.
- **JB. Tags are a filter of the search** (2026-12-22, unconfirmed).
  Decision 115, the rest of priority 2. `SearchFilter.tags` narrows before
  the limit. Pages with any of the words therefore follow only when the
  tagged pages with every word are fewer than the limit, as without tags,
  and `mode` and `total` of the MCP tool say so. Before, `mode` said
  `any-word` even where the tagged pages held every word. The hits and
  their order stay. `rankable()` reads the pages in one statement at its
  first question instead of one per page. The schema stays as it is: the
  locations of an answer share one scan of the full-text table.
- **JC. Related pages below the text** (2026-12-22, the place chosen by the
  user, the details unconfirmed). Decision 117. Up to
  three concepts of the same bundle, by the cosine of the mean vectors of
  their passages. The mean found more of the pages that authors linked
  than the best passage did (`Optimierungen.md`, 6). Left out are the pages
  the text links to, the previous and the next page, maps, deprecated
  pages, copies and translations of the same concept, and pages in another
  language. Other bundles are left out because in a library with several
  editions of a manual their closest pages are copies. The bound
  `relatedFrom` (0.88) stands in the profile of the model but not in its
  fingerprint, so no vector is computed again. It keeps 73 percent of the
  linked pairs of a bundle and 28 percent of the others. Without a model,
  and while the vectors are computed, nothing stands there. Only stored
  vectors are compared, so no request waits for the model.
- **JF. A new index takes over the bundles that did not change**
  (2026-12-22, unconfirmed). Decision 115, the last step of priority 4. The
  unit is the bundle, not the page, because links, the outline and most
  findings of a page depend on the other pages of its bundle. A bundle
  counts as unchanged when its digest is the same: every path and the
  content of every Markdown file, not their times, because a Git fetch
  gives every file a new time. Its rows are copied into the new file
  instead of editing the index in place, so the row order is that of a full
  build and readers keep a whole index. Worked out again at every build
  are the slugs, the counts, the findings across bundles and the media. Another
  build of the application, other extensions, another schema or a damaged
  file read every bundle. The development server always does. "Read now"
  reads every bundle too, as the way out when an index is in doubt.
  `POST /sync` does not, because a Git host calls it after every push. The
  schema is version 6. Not done: reading single pages of a bundle.
- **KC. Which embedding models ship** (2026-12-24, unconfirmed). Decision
  137. Snowflake Arctic Embed M 2.0 and BGE-M3 join multilingual E5 Small
  as profiles. The variable keeps its name `OKF_EMBEDDING_MODEL`. Both take
  8,192 tokens and get 512, for the memory of a batch. Their bounds of
  related pages, 0.48 and 0.62, let through about as many unlinked pairs
  as 0.88 does with E5 Small. Left out: multilingual E5 Base, which was
  larger and found less (55 and 50 of 60), and EmbeddingGemma 2, which
  found most (59 and 56) but took 478 s for the vectors and about 0.3 s per
  query, and needs Transformers.js 4. Its ONNX Runtime ships no binary for
  a Mac with an Intel processor.
