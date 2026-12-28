---
type: Guide
title: Keep a converter running
description: Run a converter on a schedule or as a service that starts by itself, update it, know which changes cost comments, and find out why a change does not arrive.
tags: [admins, converters, operation, troubleshooting]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:45:00Z" }
---

# A service that starts by itself

In Docker, the Compose files take care of it, as
[Converters in Docker](converters-in-docker.md) shows. Without Docker, a
Linux server can do it with systemd. Save this as
`/etc/systemd/system/okf-converter.service`.

```ini
[Unit]
Description=Our software list as OKF
After=network-online.target
Wants=network-online.target

[Service]
User=okf
WorkingDirectory=/opt/HenniOKFMono
EnvironmentFile=/etc/okf-converter.env
ExecStart=/usr/bin/node apps/csv-okf/src/main.ts serve --source /srv/software
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

The file `/etc/okf-converter.env` holds the tokens, such as
`OKF_PRODUCER_TOKEN=<token>`. Allow only root to read it. The user `okf` needs to read
the source and the clone, and nothing else.

```bash
sudo systemctl enable --now okf-converter
journalctl -u okf-converter
```

The second command shows what the converter says.

# A run on a schedule

For a repository or a folder as the target, `publish` runs again and again.
This line of a crontab does it every night at half past two.

```
30 2 * * * cd /opt/HenniOKFMono && /usr/bin/node apps/csv-okf/src/main.ts publish --source /srv/software --target /srv/bundles/software >> /var/log/okf-software.log 2>&1
```

A run without a change writes nothing and makes no commit, so you may run it
as often as you like. The exit code tells a script how it went.

| Exit code | Meaning |
| --- | --- |
| 0 | done, or nothing to do. Findings in the pages do not change this |
| 1 | it stopped with a reason, such as a missing folder or a refused token |
| 2 | the call was wrong |

# Which changes cost something

| You change | What happens |
| --- | --- |
| the text of a note or a cell | the page changes, everything else stays |
| the title or the folder, when the address is made from it | the page gets a new address. Old links end at "not found", and comments stay behind |
| the same, for a page with a concept id | comments and links by the id move along |
| `--id` of the converter | to the viewer it is another bundle. Comments and the visibility stay with the old one |
| `--title` | only the title |
| the file that says how to convert | all pages it concerns, at the next look |
| the source in the viewer, deleted and made again with another identifier | all its bundles count as new |

So choose the id at the start and keep it. For notes in Obsidian,
[lasting ids](obsidian-vault.md#give-notes-a-lasting-id) avoid the loss.

# Update a converter

1. Bring in the new version, with `git pull` and `npm ci` in the clone, or
   with a newer image.
2. Run `publish` into an empty folder and compare it with what you have.
3. Restart the service, or wait for the next run.

A converter with a new version number gives every bundle a new version. The
viewer then fetches all of them again once, even if no page changed.

# Take one out of service

Delete the source in the viewer first, then stop the converter. In the other
order the viewer keeps the last state and reports an error. The comments stay stored and come
back when the same source returns with the same identifier and bundle id.

If you only stop the converter, readers keep the last state for as long as you
like. That is useful while you move it to another computer.

# When a change does not arrive

Go through the way of the change from the front.

1. **Is it saved?** For a repository as the source, is it also pushed?
2. **Did the converter take it?** Look into its output. It names everything it
   left out.
3. **Did the viewer ask?** It asks about once a minute, and only while someone
   reads. **Read now** under **Status** asks at once.
4. **Is there an error?** **Status** shows it for each source.

| The viewer or the converter says | Why | What helps |
| --- | --- | --- |
| "The service is not reachable" | it does not run, or it answers on its own computer only | start it. For another computer, `--host 0.0.0.0` and a token |
| a message with 401 | the token is missing or another one | compare `OKF_PRODUCER_TOKEN` of the converter with the variable the source names |
| the status 503 | the converter has nothing to deliver, such as for a mistake in its file | read its output. The viewer keeps the last state |
| "it may have changed meanwhile" | a file changed while the viewer fetched it | nothing. The next look brings it |
| "The folder holds files the converter did not write" | the target is not empty | choose another folder with `--path` |
| "The port 3390 is in use" | another converter runs already | give each its own port with `--port` |
| "The source and the target must not lie in each other" | the result would become part of the source | choose a target beside the source |

While something is wrong, readers keep the last good state. Only a source that
says "there is no such bundle any more" removes one.
