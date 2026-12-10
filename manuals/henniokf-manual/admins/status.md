---
type: Guide
title: Status and reading anew
description: The status page, "Read now", and reading the sources from a script.
tags: [manual, admins, status, sync]
generated: { by: claude-code/2.1.337, at: "2026-12-10T11:00:00Z" }
---

# The status page

The gear, then **Status**, or the link in the footer:

![The status page](../images/status.png)

- the **last read** of the sources: when, how long, whether the index was
  built, and the last failure;
- **Read now**: reads every source at once and builds the index anew;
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
