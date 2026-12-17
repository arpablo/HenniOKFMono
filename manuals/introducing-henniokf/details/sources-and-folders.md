---
type: Guide
title: Sources and folders
description: Where the OKF Viewer gets its bundles - directories, zip files and Git repositories, each with one bundle or several - how it keeps them current, how a private repository gets its token, and how the admin sorts bundles into folders.
tags: [sources, git, folders, library]
generated: { by: claude-code/2.1.339, at: "2026-12-17T16:00:00Z" }
---

# The library

An instance of the OKF Viewer shows the bundles of its
[library](../glossary.md#library): a list of sources and, optionally,
folders. On the first start it is seeded from a library file, or from a
single bundle. After that the admin changes it in the browser, and the
copy in the [data directory](../glossary.md#data-directory) is what
counts.

# Three kinds of sources

| Source | Created where | Note |
| --- | --- | --- |
| Git repository | in the browser, under **Sources** | GitHub, Gitea or any other host over HTTPS |
| directory | in the library file on the server | read where it lies; nothing is copied |
| zip file | in the library file on the server | unpacked when it changed |

Each [source](../glossary.md#source) holds **one bundle** or a
**collection**, a folder with one bundle per subfolder. A Git source can
name a branch or tag and a path inside the repository.

![The page Sources: three directory sources, each with the button Delete, and the form for a new Git source with identifier, address, branch or tag, path, what it holds and the token variable](../images/sources.png)

# Tokens stay on the server

A private repository needs a token. The admin never types it into the
browser. The form asks only for the name of a variable, starting with
`OKF_SOURCE_`, and the value stands in the environment of the server.
The page says whether the variable is set, never its value.

# Keeping current

The OKF Viewer looks at most every 60 seconds, at a request, whether a source
changed, and builds its search index anew if so. For a Git source it
asks for the commit first and fetches only when the commit is new. When
fetching fails, the last state stays and the reason becomes a finding.

The admin can also read every source at once with **Read now** on the
status page. A script or the webhook of a Git host can do the same with
a token of its own.

![The status page: the last read with its duration, the index built anew, eight bundles with 197 pages and two findings, and the button Read now](../images/status.png)

# Folders

The admin sorts the bundles into [folders](../glossary.md#folder), at
most three levels deep and 200 in all. A folder's own page renames it,
moves it, takes a cover image and chooses its bundles from the library
with a filter.

![The folders as a tree, with the form for a new folder](../images/folders.png)

A bundle may stand in any number of folders or in none, and stays the
same bundle. Folders only order: they grant no rights and never change a
bundle. The start page shows the folders of the top level and the
bundles in no folder. A folder page has a search field that searches only
that folder and its subfolders, and links to the tags and types of the
folder.

![The folder Knowledge with its search field, the links to its tags and types, and three bundle tiles](../images/folder.png)

A folder without a cover image shows the covers of its bundles. A
bundle shows the first image of its root page, or a drawn cover with
its initials.

Back to the [article](../article.md).
