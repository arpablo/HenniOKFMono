---
type: Guide
title: Status
description: What needs attention, the status page, Read now, visits per day, and reading the sources from a script.
tags: [admins, status, sync]
generated: { by: claude-code/2.1.353, at: "2026-12-24T10:40:00Z" }
---

# Is everything all right?

The status page answers that question in one look. It shows when the
sources were read last, how big the library is, and which version of the
viewer runs.

# What needs attention

The gear leads to the settings, and their first box tells you whether you
have something to do. It names

- a reading of the library that failed, and errors in the library file,
- every source that could not be read, with the reason,
- a backup that failed or is overdue,
- the bundles with pages past their date of review.

Each line leads to the page that helps. When there is nothing to do, the
box says so. Below stand the time of the last reading and of the last
backup.

> [!NOTE]
> The box knows only about backups by the service `backup` or by
> `docker/backup.sh`. Without either it says that no backup has reported,
> which is not counted as a fault.

# The status page

The gear, then **Status**, or the link in the footer:

![The status page](../images/status.png)

- the **last read** of the sources: when, how long, whether the index was
  built, and the last failure;
- a line **New index** at the top while a new one is being built, with the
  time it began. Load the page again to see whether it is ready;
- **Read now**: reads every source at once and builds the index anew from
  every bundle, also from those that did not change,
  while readers keep the last version. A restart alone keeps an index that
  still matches the sources;
- the **backup**: when the last one succeeded, and the reason when the
  last run failed;
- the **semantic search (RAG)**: whether it is on, the library that
  computes the vectors with its version, the model, and how many pages have
  vectors. When it is off, the page names the variable that switches it on.
  [The semantic search](../agents/semantic-search.md) explains it;
- the **sources** with their state, the bundles that have **findings**,
  each with a link to its page of findings, and the findings of the
  sources themselves;
- the **visits** of the start page and the welcome page, day by day;
- the **configuration**: the library, the data directory, whether the
  setup token and the sync token are set (never their values), the main
  address, where the session secret comes from, the sign-in limit, the
  style variant;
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

# Reading from a script

With `OKF_SYNC_TOKEN` set, a script or the webhook of a Git host reads
the sources at once:

```bash
curl -X POST -H "Authorization: Bearer <sync-token>" https://<subdomain>.<domain>/sync
```

It reads again only the bundles whose content changed.

The token goes only into the header; a token in the address is refused.
The answer names each source as `read`, `cached` (fetching failed, its
last state was read) or `failed`; the reason stands on this page.
