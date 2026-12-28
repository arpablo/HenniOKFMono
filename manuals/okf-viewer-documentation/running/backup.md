---
type: Guide
title: Backup and restore
description: What the daily backup holds, where it lies, a second copy elsewhere, and how to restore it.
tags: [backup, restore, docker]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# The daily backup

The service `backup` of the server's Compose file starts with the viewer. It
writes an archive at once and then every 24 hours to
`/srv/okf-bundle-viewer-backup`. It removes archives older than 14 days, but
only after a backup that succeeded. While backups fail, the older archives
stay.

The archive holds everything that exists nowhere else, such as accounts,
comments and every setting of the admin.
[The data directory](../reference/data-directory.md) lists each file and whether
it is part of the backup. The databases are copied with the backup function of
SQLite and checked.

After each run the settings show the time of the last backup. They warn you of
[one that failed or is overdue](settings-overview.md#what-needs-attention).
The log is that of the container `okf-bundle-viewer-backup`.

> [!WARNING]
> A backup on the same server does not survive the loss of the server. Copy
> the archives elsewhere regularly, or use the snapshots of your provider.

A viewer on your own computer has no such service. Stop it and copy its data
directory.

# With a script and cron

Where there is a terminal, `docker/backup.sh` writes the same archive while
the viewer runs. It can also send a second copy to another machine. This line
in `crontab -e` runs it daily at 03:15.

```text
15 3 * * * /opt/okf-bundle-viewer/docker/backup.sh >> /var/log/okf-bundle-viewer-backup.log 2>&1
```

| Variable | Default | What it sets |
| --- | --- | --- |
| `OKF_DATA_DIR` | `/srv/okf-bundle-viewer` | the data directory |
| `BACKUP_DIR` | `/srv/okf-bundle-viewer-backup` | where the script puts the archives. For the service it is `OKF_BACKUP_DIR` |
| `BACKUP_DAYS` | `14` | how many days archives are kept, also for the service |
| `BACKUP_EVERY_HOURS` | `24` | the time between two runs, also for the service |
| `BACKUP_CONTAINER` | `okf-bundle-viewer` | the running container |
| `BACKUP_COPY_TO` | empty | an `rsync` target for a second copy |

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

The index and the fetched sources are built anew at the start. Remove
`/srv/okf-bundle-viewer.old` once everything works.

Keep `OKF_LIBRARY` or `OKF_BUNDLE` in `docker/.env` as it was at the time
of the backup, also on a new server. With another value the viewer starts
with a new library and keeps the restored one only as
`library.previous.json`.

# An archive from before 2026-12-22

> [!WARNING]
> Archives written before 2026-12-22 lack `visibility.json`, `access.json`
> and the featured bundle. Started as it is, such an archive shows every
> bundle to everyone, also those you had hidden.

When `visibility.json` is missing after unpacking, keep all bundles with the admins
at first. Before `up -d`, set `OKF_VISIBILITY_STRICT=true` in
`docker/.env` and write an empty file:

```bash
echo '{ "version": 2, "bundles": {} }' > /srv/okf-bundle-viewer/visibility.json
chown 1000:1000 /srv/okf-bundle-viewer/visibility.json
```

Then sign in as an admin, choose the level of every bundle at
`/settings/visibility` and save. The saved levels stay when you take
`OKF_VISIBILITY_STRICT` out again. Set the switches for guests and the
featured bundle anew.
