---
type: Guide
title: Updates and backups
description: Updating to a new image, going back, the daily backup and how to restore it.
tags: [updates, backup, restore, docker]
generated: { by: claude-code/2.1.353, at: "2026-12-28T10:00:00Z" }
---

# Keeping it fresh and safe

An update is just a new image. The data directory stays where it is, so
your accounts, comments and folders survive every update. And a daily
backup makes sure they survive a bad day too.

# Updating

With the image from the registry:

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

pulls a new `latest` and replaces the container; the data stays. In the
Docker Manager, the button "Update" does the same. With an image built on
the server, first `git pull` and `docker/build.sh -t okf-bundle-viewer`.

**Staying on releases:** name a version in `docker/.env`, such as
`OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:0.1`. Then `up -d` brings the
newest `0.1.x`, and not every change of the code.

**Going back:** name an earlier tag, a version, the short commit or the date, in
`docker/.env`, such as
`OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:<commit>`, and run
`up -d` again. `/status` shows the version that runs.

# The daily backup

The service `backup` of the Compose file writes an archive at its start
and then every 24 hours to `/srv/okf-bundle-viewer-backup`, and removes
archives older than 14 days, but only after a backup that succeeded:
while backups fail, the older archives stay. The archive holds the accounts
and comments, the styles, the images of the folders, the approved plugins
and every setting of the admin. These are the sources and folders
(`library.json`), [who sees which bundle](../admins/who-sees-what.md)
(`visibility.json`), what guests may (`access.json`), the featured bundle,
the extensions and the height of icons. The archive also holds the
[number of visits per day](../admins/status.md#visits) (`visits.json`). The databases are copied with the backup function of
SQLite and checked. The
index and the fetched sources are not backed up: they are built anew.

Every run leaves a note in `backup-state.json` of the data directory. The
settings show the admin [a backup that failed or is overdue](../admins/status.md).

Where there is a terminal, `docker/backup.sh` does the same through
cron, and `BACKUP_COPY_TO` names an `rsync` target for a second copy.

> [!WARNING]
> A backup on the same server does not survive the loss of
> the server. Copy the archives elsewhere regularly, or use the snapshots
> of your provider.

# Restoring

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml down
mkdir -p /srv/okf-bundle-viewer.restore
tar -xzf /srv/okf-bundle-viewer-backup/okf-bundle-viewer-<time>.tar.gz -C /srv/okf-bundle-viewer.restore
mv /srv/okf-bundle-viewer /srv/okf-bundle-viewer.old
mv /srv/okf-bundle-viewer.restore /srv/okf-bundle-viewer
chown -R 1000:1000 /srv/okf-bundle-viewer
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

Remove `/srv/okf-bundle-viewer.old` once everything works.

Keep `OKF_LIBRARY` or `OKF_BUNDLE` in `docker/.env` as it was at the time
of the backup, also on a new server. With another value the viewer starts
with a new library and keeps the restored one only as
`library.previous.json`.

> [!WARNING]
> Archives written before 2026-12-22 lack `visibility.json`. Started as it
> is, such an archive shows every bundle to everyone, also those you had
> hidden.

When the file is missing after unpacking, keep all bundles with the admins
at first. Before `up -d`, set `OKF_VISIBILITY_STRICT=true` in
`docker/.env` and write an empty file:

```bash
echo '{ "version": 2, "bundles": {} }' > /srv/okf-bundle-viewer/visibility.json
chown 1000:1000 /srv/okf-bundle-viewer/visibility.json
```

Then sign in as an admin, choose the level of every bundle at
`/settings/visibility` and save. The saved levels stay when you take
`OKF_VISIBILITY_STRICT` out again.
