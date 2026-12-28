---
type: Guide
title: How the viewer works
description: The way of a bundle from its source to the page, what happens on a request, and where to look in the code.
tags: [architecture, library, index]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# The way of a page

```
source  ──  library  ──  index  ──  page, search, MCP
folder,     which        SQLite     React or JSON
Git, zip,   bundles,
service     in folders
```

The viewer reads the bundles, writes what it found into an index, and answers from
the index. It never writes into a bundle.

All paths below without a folder in front lie in `apps/bundle-viewer/src/lib/`.

# 1. The library file says what to read

`library.json` in the data directory names the sources and the folders. On the
first start `store.ts` creates it from the file in `OKF_LIBRARY` or the path in
`OKF_BUNDLE`. After that the admin changes it in the browser. `library-file.ts`
reads it and leaves out an entry that is faulty.

# 2. The sources are fetched

`@okfmono/okf-sources` fetches each source and gives it a version. When a source
does not answer, its last fetched state stays.

`library.ts` starts this on the first request, and after that when a request comes and
the last look is older than `OKF_REFRESH_SECONDS`. There is no timer. The address
`/sync` starts it from outside.

# 3. The index is built beside the old one

A new index is needed when the list of sources, a version or an extension
changed. `index-builder.ts` builds it in a thread of its own, so the
server keeps answering.

- Only bundles whose files changed are read again. The others are taken over from
  the index in use.
- The new index is a new file, moved into place when it is complete. No reader
  sees half of it.
- A request waits half a second for a reading. After that it gets the last
  version, and a later request the new one.

A change of the folders or of the title needs no new index.

# 4. A request finds out who asks

`loadLibrary()` in `load.ts` is the first call of almost every page. It finds the account of the
visitor and sets which bundles this visitor may see. From then on the index
leaves out every other bundle, in lists, in the search and in the graph.

Read bundles only after this call. A page that asks the index without it sees
what a guest sees.

# 5. The page is put together

Take the address `/bundles/<slug>/read/<path>`.

1. `src/app/bundles/[slug]/read/[[...route]]/page.tsx` looks the address up in the
   index. An address never becomes the path of a file.
2. `prepareReading()` in `reading.ts` collects what the page, its embeds and its
   hazards need, once per request.
3. `ReadingPage` in `src/components/reading-page.tsx` puts the parts together. Most
   of them come from [okf-react](../interface/overview.md).

These pages render on the server. Only parts with a state of their own, such
as the search field, also run in the browser.

# 6. A form changes something

A form calls a server action. The file with `"use server"` lies in `src/app/`, and
the work is often done by `@okfmono/okf-next/actions`. An action checks the
session and the role itself, because anyone can call its address.

# 7. An agent asks the same index

`src/app/mcp/route.ts` offers search and reading over MCP. It uses the same index
and the same rules for who sees what. `/llms.txt`, `/agents.md` and
`/openapi.json` describe the viewer for agents. They come from `contract.ts`, and a
test compares its list with the routes that exist.

# State that must exist once

Next.js can load a module several times, once for pages and once for
routes. A value in a plain variable then exists several times. What the whole
server shares stands on `globalThis`, or in a file of the data directory.

# Where to look

| Question | Place |
| --- | --- |
| What does this module do? | `context/inventory/`, one line per module |
| Why is it like this? | `context/decisions.md`, a list with a date for each decision |
| What went wrong here before? | `context/memory/`, by topic |
| Which files does the viewer keep? | the page "The data directory" of the bundle **OKF Viewer Documentation** |
