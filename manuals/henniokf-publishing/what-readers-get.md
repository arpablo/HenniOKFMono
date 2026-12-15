---
type: Guide
title: What readers get
description: The start page, the reading page, search, tags, types, the graph, trust marks, languages, comments, ratings and bookmarks, as a reader meets them.
tags: [publishing, readers, features]
generated: { by: claude-code/2.1.347, at: "2026-12-15T10:00:00Z" }
---

# The start page

A reader who opens the address of the viewer sees the title of your
library, a large search field and your folders and bundles as cards. A
card names what is inside and its extent, such as "17 pages". When you
put one bundle **in focus**, it stands above them for everyone
([The library](the-library.md)). A viewer with exactly one bundle and no
folder opens that bundle at once.

![The start page with the folders of the library](images/start-page.png)

# The reading page

Every page of your bundle becomes a web page with an address of its own,
`/bundles/<bundle>/read/<path>`, which readers can link to and share.

- On the left stands the table of contents of the bundle, built from
  the `index.md` of its folders. A map of the bundle can offer a second
  order ([Beyond plain OKF](beyond-plain-okf.md)).
- The page shows its breadcrumb, title, type, tags and description,
  then the badges of trust and lifecycle, the text, and **Previous** and
  **Next** in the order of the contents.
- **About the page** opens a panel with the details of the front
  matter, the sources, who generated and verified the page, the pages
  that link to it, and a small graph of its neighbours.
- Images open large with a click. Tables, code, footnotes and the boxes
  of GitHub alerts such as `> [!WARNING]` are shown as such.
- On a phone the contents and the panel slide in from the sides.

![A page of a bundle](images/reading-page.png)

# Trust and lifecycle

Your front matter turns into marks a reader understands at a glance.

![The badge below the title](images/badges.png)

| Mark | Comes from |
| --- | --- |
| Human-reviewed | a person (`human:...`) in `verified` after the last change |
| Machine-confirmed | a process or team in `verified` after the last change |
| Unverified | no verification after the last change |
| Draft | `status: draft` |
| Deprecated, with a link to the successor | `status: deprecated` and `superseded_by` |
| Due for review | the date in `stale_after` has passed |

A bundle in which no page has `generated` or `verified` shows no trust
badges at all. The marks are advice and never hide a page.

# Finding things

- **Search** finds words in the title, description, tags and text of
  every page, by their beginning. It can look in every bundle, in one
  bundle or in chosen folders. Filters narrow it by type, status, trust
  and review, and **Current only** leaves out deprecated pages.
- **Tags** and **Types** show clouds of your keywords and types, for
  every bundle, one bundle or a folder.
- **Graph** draws every page of a bundle as a dot and every link as a
  line, coloured by type.
- Each bundle has a page of **findings** that lists what in it does not
  follow OKF. Readers see it too.

# Languages

The interface speaks English and German and follows the browser until
the reader chooses. The text of your bundle stays in the language you
wrote it in. A bundle that follows the OKF Structured Concept Profile
can lead from a page to its translations ([Beyond plain OKF](beyond-plain-okf.md)).

# What signed-in readers add

| Feature | What it does |
| --- | --- |
| Comments | a comment on a paragraph, list item, table, heading or image, or on the whole page, with replies. Your feedback channel |
| Ratings | one to five stars at the end of a page. Everybody sees the average |
| Favorites | the pages a reader rated highly, across every bundle |
| Bookmarks | private bookmarks of pages, without a rating |
| Reading history | off until the reader switches it on, then the last 50 pages and where they stopped reading |
| Own layout | one of the layouts of the viewer for their own browser |

Who may do which of these is yours to decide
([People and access](people-and-access.md)).

The **OKF Viewer Manual**, folders Guests and Users, describes each of
these features in full.
