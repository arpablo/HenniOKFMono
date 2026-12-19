---
type: Note
title: Links and images
description: Links and images that lead nowhere, out of the bundle or to a file that is not served.
tags: [paths, links]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

Each line below should raise one finding.

* [A page not written yet](not-written-yet.md) raises `link-broken`.
* [A file over FTP](ftp://fina.example/manual.pdf) raises `link-scheme`.
* [A page outside](../../outside.md) raises `path-outside`.
* [A hidden note](../.private/notes.md) raises `path-hidden`.
* [A program](../files/tool.exe) raises `media-type`.

The first image is missing and raises `media-missing`.

![A photo that does not exist](../images/missing.jpg)

The second image is a text file and raises `media-type`.

![A text file in place of a photo](../files/notes.txt)
