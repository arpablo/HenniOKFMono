---
type: Guide
title: Status and visits
description: What the status page shows, reading the sources at once, and how often the start page was opened.
tags: [status, visits, version]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Is everything all right?

The status page answers that question in one look. It shows when the
sources were read last, how big the library is, and which version of the
viewer runs.

# The status page

The gear, then **Status**, or the link in the footer:

![The status page](../images/status.png)

- the **last read** of the sources: when, how long, whether the index was
  built, and the last failure
- a line **New index** at the top while a new one is being built, with the
  time it began. Load the page again to see whether it is ready
- **Read now**, which [reads every source at once](when-a-change-shows.md)
- the **backup**: when the last one succeeded, and the reason when the
  last run failed
- the **semantic search (RAG)**: whether it is on, the library that
  computes the vectors with its version, the model, and how many pages have
  vectors. When it is off, the page names the variable that switches it on.
  [Switching on the semantic search](semantic-search.md) explains it
- the **sources** with their state, the bundles that have **findings**,
  each with a link to its page of findings, and the findings of the
  sources themselves
- the **visits** of the start page and the welcome page, day by day
- the **configuration**: the library, the data directory, whether the
  setup token and the sync token are set (never their values), the main
  address, where the session secret comes from, the sign-in limit, the
  style variant
- the **version**: the newest release the viewer contains, with a link to
  its page on GitHub, the commit and the time of the build. When the build
  is newer than that release, a line below names the number of commits
  since.

# Visits

The table shows how often the start page and the welcome page were opened
on each of the last 14 days, with the sum of the last 30 days on top. The
start page is split into guests and signed-in accounts. For the welcome
page the last column counts the browsers that opened the start page for
the first time and were led there.

The viewer keeps only a date and these numbers, in `visits.json` in the
data directory, for 400 days. It stores no name, no address and nothing
about the browser. So the numbers say how often a page was opened, not how
many people came.

- A day begins at midnight UTC.
- A browser without JavaScript is not counted.
- Search engines and other programs are left out when they name
  themselves. The others are counted.
- Other pages are not counted. A library of one bundle opens that bundle
  in place of the start page, so its start page stays at zero.
