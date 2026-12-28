---
type: Guide
title: Connect a converter
description: The way of an existing converter into your library in six steps, from the first try in an empty folder to the release for readers.
tags: [admins, converters, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-26T14:15:00Z" }
---

# What you need

You are the admin of a viewer, and there is a converter for your format. It may be
one of the two that come with the viewer, for [Obsidian](obsidian-vault.md)
and for [CSV files](csv-table.md), or one that somebody wrote for you. The
steps are the same for all converters that use the framework of the repository.

You need a terminal, and either Docker or a clone of the repository of the
viewer with Node.js 22.18 or newer after `npm ci`. You do not need to
program.

In the commands below, `<converter>` stands for how your converter is called.

| Converter | `<converter>` |
| --- | --- |
| Obsidian | `npm run obsidian --` |
| CSV file | `npm run csv --` |
| one of someone else | what its author names, such as `node apps/glossary/main.mts` |

# Step 1, ask what it does

A converter is a program that reads your files. Clear these questions before
you run one you did not write.

- Which files does it read, and what does it leave out?
- Which file says how it converts, and where does that file lie?
- Does it change the source? A converter should not. The one for Obsidian does
  it only with the command `ids --write`.
- What becomes of private things, such as notes to yourself or columns with
  phone numbers?
- What is the address of a page made from? If it is the title, a new title gives the
  page a new address.

# Step 2, try it into an empty folder

```bash
<converter> publish --source <your-folder> --target <empty-folder>
```

Nothing reaches the viewer yet. Read the output, which has three parts.

```
software: 12 files, version de8049cafaea
  software.csv: line 7 has nothing in "name" and was left out
try: 12 pages, 0 errors, 0 warnings, 0 info, conformant with OKF 0.3
```

The first line names the bundle. Then follows what was left out or could not
be used. At the end stand the findings, which are mistakes in the pages.

`publish` writes the bundle even when there are findings. Decide yourself
whether they matter. Errors break the rules of OKF. Warnings and infos do not.

# Step 3, look at it as a reader

In a clone of the repository, this opens the result in a viewer of its own.

```bash
npm run viewer -- <empty-folder>
```

Open `http://localhost:3382`. Look for things that should not be there. Search for a
name or a word that must stay private. Every page can hold more than you
expect, since the converters for Obsidian and CSV files keep all properties and
columns on the page.

Repeat steps 2 and 3 until you like what you see.

# Step 4, choose how it runs

| Your situation | Choose |
| --- | --- |
| The viewer runs in Docker, and the source lies on the same computer | [a service in Docker](converters-in-docker.md) |
| The viewer and the converter run on one computer without Docker | a service |
| The source lies on a laptop, the viewer on a server | a Git repository |
| The source lies in a folder of a Git repository | a service that [reads it from there](converters-in-docker.md#a-repository-in-place-of-a-folder) |
| You want to see earlier states, or check each change before it goes out | a Git repository |
| The converter runs on the server of the viewer, once a night | a folder |

# Step 5, connect it

**As a service.** Start it and leave it running.

```bash
<converter> serve --source <your-folder> --id garden
```

It prints an address. In the viewer, open **Sources** and enter it under **New
web service**. The service answers only programs on the same computer. For
others it needs `--host 0.0.0.0` and a token in `OKF_PRODUCER_TOKEN`. The
viewer reads the same token from a variable such as `OKF_SOURCE_GARDEN`, and
you enter the name of this variable in the source. Put HTTPS in front of the
service when it leaves your own network.

**Through a Git repository.** Write into it instead of the empty folder.

```bash
<converter> publish --source <your-folder> --target https://<host>/<owner>/<repository>.git --path bundles/garden
```

The token for writing stands in `OKF_PRODUCER_TARGET_TOKEN`. In the viewer,
add the repository under **New Git source** with the same path. The layout is
one bundle.

**Through a folder.** Let the converter write into a folder on the server. A
source of the kind directory reads it. It stands in `library.json` in the
data directory of the viewer and cannot be made in the browser.

```json
{ "id": "garden", "kind": "directory", "directory": "/srv/bundles/garden", "layout": "bundle" }
```

The folder after `--path`, or the target folder itself, belongs to the
converter alone. It removes files it wrote earlier, and it stops when it finds
one it did not write.

# Step 6, release it

A new bundle of a **web service** is visible to admins only. Look at it once
more, then choose who reads it under **Visibility of bundles**. A bundle from
a **repository or a folder** is visible to everyone at once, unless the viewer
is set to be strict. If it is not for everyone, hide it right after the first
reading.

Put the bundle into a folder of the start page under **Folders**. Then
change one thing in your source and wait for it to arrive. After that,
[Keep a converter running](keep-a-converter-running.md) is for you.
