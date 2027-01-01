---
type: Guide
title: The settings at a glance
description: What stands behind the gear, area by area, and the box that names what needs your attention.
tags: [settings, attention, overview]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
---

# Behind the gear

The gear in the header leads to the settings. Only an admin sees it. The
pages stand in five areas.

![The settings of the admin as tiles](../images/settings.png)

| Area | Page | What you do there |
| --- | --- | --- |
| Library | **Sources** | add and change the [Git repositories](git-sources.md) and [web services](other-sources.md) |
| Library | **Folders** | set the title of the library and sort the bundles into [folders](folders.md) |
| Library | **Vocabulary** | choose [what types and tags mean](vocabulary.md) for all bundles |
| Library | **Rules** | choose [the rules for all bundles](rules.md) and see what the viewer checks |
| Library | **Featured bundle or map** | choose [what stands in focus](focus.md) on the start page |
| People and access | **Users** | create and change [accounts](accounts.md), and the [keys of agents](agent-access.md) |
| People and access | **Visibility of bundles** | decide [who sees which bundle](who-sees-what.md) |
| Appearance | **Layout** | [choose a layout](layout.md) or make [one of your own](own-layout.md) |
| Viewer | **Viewer Configuration** | switch [what guests may](who-sees-what.md#what-guests-may) and the [extensions](extensions.md) |
| Viewer | **PDF layout** | choose [how a map looks as a PDF](pdf-layout.md) |
| Viewer | **Plugin releases** | [approve plugins](approving-plugins.md) made from the skills of the bundles |
| System | **Status** | see the [state of the viewer](status.md) and read the sources at once |

Settings that belong to the installation, such as the address or the mail
server, are variables of the environment. [All settings](../reference/settings.md)
lists them.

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
