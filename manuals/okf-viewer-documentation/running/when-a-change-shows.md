---
type: Guide
title: When a change shows
description: How often the viewer looks for changes, how to read the sources at once, and what readers see when a source does not answer.
tags: [sources, sync, webhook, updates]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Every minute

The viewer looks every 60 seconds (`OKF_REFRESH_SECONDS`) whether a
source changed, and builds the search index anew if so. It does this in the
background. Until the new index is ready, everyone reads the last version,
so in a large library the first visitor after a change may still see the
old text.

Only the bundles whose files changed are read again. The others are taken
over from the last index, so a change in one bundle of a large library
shows sooner.

After a restart the viewer keeps the index it has when no source and no
extension changed. It builds the index anew after an update of the viewer.

When a source cannot be fetched, readers keep seeing its last state. The page
[Status](status.md) names the reason.

# At once, by hand

**Read now** on the page [Status](status.md) reads every source at
once and builds the index anew from every bundle, also from those that did
not change.

# At once, after a push

With `OKF_SYNC_TOKEN` set, a script or the webhook of your Git host tells the
viewer to read the sources. It reads again only the bundles whose content
changed.

```bash
curl -X POST -H "Authorization: Bearer <sync-token>" https://<subdomain>.<domain>/sync
```

The token goes only into the header. A token in the address is refused. The
answer names the state of each source.

| State | Meaning |
| --- | --- |
| `read` | the source was read |
| `cached` | fetching failed, and its last state was read |
| `failed` | the source could not be read. **Status** names the reason |

`openssl rand -hex 32` makes a good token. It is set like every other
[variable of the viewer](../reference/settings.md).
