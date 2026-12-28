---
type: Guide
title: Approving plugins
description: Reviewing and publishing the plugins made from the skills of your bundles, and taking a bad version back.
tags: [plugins, skills, approval, releases]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# From a skill to a plugin

A bundle with skills gives plugins for Claude Code and Codex
([Installing a plugin](../agents/installing-plugins.md) says what they are). The
viewer prepares a candidate from the current bundles. Nothing is public
before an admin approves it.

The extension **Skills and plugins** must be on
([Extensions](extensions.md)). In production the viewer also needs
its address with `https`, as `OKF_URL` or `OKF_HOST` sets it. The address must
have no path. Without it, the page `/plugins` explains the setting and offers
no downloads.

# Approving

Open **Settings** and there the tile **Plugin releases** in the area
**Viewer**. The page lists every
candidate with the pages it is made from. The title of a candidate leads
to its plugin page or its bundle, and each skill to its page. A
published plugin leads to its own page under `/plugins`. A candidate with a finding names what to repair in the bundle
and cannot be approved. A note at a candidate names a skill that has no
description, or one of more than 1024 characters. An agent chooses a
skill by its description. Without one it gets the title, and a longer one
is cut. You can approve such a candidate, but a better description in the
bundle helps more.

1. Open **Review files and checksums** and read the files of the candidate. They are exactly
   what a reader will download.
2. Choose **Approve and publish**. The plugin appears on the page Plugins
   with the version 1.0.0.
3. After a change of a skill or a reference the candidate appears again.
   Approve it to publish the next version.

The first approval fixes the name of the marketplace and the address. Each
further approval raises the last number of the version by one.

# Taking a version back

Under **Release status** you activate an older version, block one version,
name a successor or withdraw a plugin. The viewer keeps the last five versions
of a plugin.

For a version with bad content, take these two steps.

1. Activate the last good version. The bad one stays at its own address.
2. Block the bad version. Its files are deleted for good, and its addresses
   answer 404. The other versions stay.

A blocked version and a withdrawn plugin cannot be brought back. A plugin
that you withdraw or rename gives up its id for good. Copies that people
downloaded stay with them.

To stop every download at once, switch **Skills and plugins** off. The
approved versions stay stored.

# Plugins and hidden bundles

A plugin with files from a bundle you hid is missing for everyone who may not
see that bundle, also when only one skill or one reference comes from there.
Make the bundle visible, or approve a version without that part. The plugin
stays missing when you remove the hidden bundle from the library. A plugin
from a visible bundle stays on offer until you withdraw it.

# Space, log and history

Allow 16 MiB for each ZIP and 64 MiB for the whole marketplace, plus room for
five versions of each plugin. The approved versions lie in
`plugin-releases/store.sqlite` of the
[data directory](../reference/data-directory.md) and are part of the
[backup](backup.md).

A failed action stands in the log as `Plugin release` with the kind of error.
The history of every approval stands in a table of that database. Read it in a
restored copy with SQLite.

```sql
SELECT revision, at, actor, action, id, version, digest FROM events
ORDER BY revision DESC;
```

Before you go back to an older version of the viewer, switch **Skills and
plugins** off. An early one knows no approval and could offer the current
content of the bundles.
