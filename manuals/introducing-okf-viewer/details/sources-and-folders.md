---
type: Guide
title: Sources and folders
description: Where the OKF Viewer gets its bundles, directories, Git repositories on GitHub or Gitea and web services, how it keeps them current, and how folders give a library its order.
tags: [sources, git, github, gitea, folders, library]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# The library

Everything the OKF Viewer shows comes from its
[library](../glossary.md#library). The library is a list of sources and,
if you like, folders. On the very first start it is filled from a small
file. After that the admin changes it in the browser.

# Where bundles come from

A [source](../glossary.md#source) tells the viewer where to find bundles.

| Source | Where it is set up | What happens |
| --- | --- | --- |
| a directory | in the library file on the server | read where it lies, nothing is copied |
| a zip file | in the library file on the server | unpacked when it changed |
| a Git repository | in the browser, under **Sources** | GitHub, Gitea or any other host over HTTPS |
| a web service | in the browser, under **Sources** | asked for its bundles, such as a converter for a [table](csv-tables.md) or a [vault](obsidian-vaults.md) |

A source holds one bundle, or a collection with one bundle per subfolder.
A Git source can name a branch or a tag and a path inside the repository.

![The page Sources with the form for a new Git source](../images/sources.png)

A private repository needs a token. The admin never types it into the
browser. The form only asks for the name of a variable that starts with
`OKF_SOURCE_`, and the value lives in the environment of the server.

# Staying current

At most once a minute, when someone opens a page, the viewer checks
whether a source changed. For a Git source it asks for the latest commit
first and fetches only when there is a new one. When fetching fails, the
last good state stays and the reason shows up as a finding.

The status page has a button **Read now** for the impatient. A webhook of
a Git host can do the same after every push.

# Folders

Folders give a library its order. The admin creates them in the settings,
up to three levels deep, and gives each one an image of its own.

![The folders of the library as a tree, with the form for a new folder](../images/folders.png)

A bundle can stand in as many folders as you like, or in none. It stays
one bundle and is never copied. Folders only order. They grant no rights
and never change a bundle.

The start page shows the folders of the top level as tiles. Each folder
page has its own search, tag cloud and type cloud, as
[Navigating in context](navigation.md) explains.

Back to [part 2](../a-library-of-bundles.md).
