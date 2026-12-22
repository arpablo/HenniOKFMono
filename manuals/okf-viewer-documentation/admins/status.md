---
type: Guide
title: Status
description: The status page, Read now, and reading the sources from a script.
tags: [admins, status, sync]
generated: { by: claude-code/2.1.353, at: "2026-12-22T15:41:00Z" }
---

# Is everything all right?

The status page answers that question in one look. It shows when the
sources were read last, how big the library is, and which version of the
viewer runs.

# The status page

The gear, then **Status**, or the link in the footer:

![The status page](../images/status.png)

- the **last read** of the sources: when, how long, whether the index was
  built, and the last failure;
- a line **New index** at the top while a new one is being built, with the
  time it began. Load the page again to see whether it is ready;
- **Read now**: reads every source at once and builds the index anew,
  while readers keep the last version;
- the **sources** with their state, the bundles that have **findings**,
  each with a link to its page of findings, and the findings of the
  sources themselves;
- the **configuration**: the library, the data directory, whether the
  setup token and the sync token are set (never their values), the main
  address, where the session secret comes from, the sign-in limit, the
  style variant;
- the **version**: the commit and the time of the build.

# Reading from a script

With `OKF_SYNC_TOKEN` set, a script or the webhook of a Git host reads
the sources at once:

```bash
curl -X POST -H "Authorization: Bearer <sync-token>" https://<subdomain>.<domain>/sync
```

The token goes only into the header; a token in the address is refused.
The answer names each source as `read`, `cached` (fetching failed, its
last state was read) or `failed`; the reason stands on this page.
