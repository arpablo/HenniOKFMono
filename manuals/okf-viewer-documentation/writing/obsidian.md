---
type: Guide
title: Writing in Obsidian
description: How to write a bundle in Obsidian and read it in the viewer, and how a converter brings in a vault that stays as it is.
tags: [obsidian, writing, converter]
sources:
  - id: obsidian-links
    title: Obsidian Help, Internal links
    resource: https://obsidian.md/help/links
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Write there, read here

[Obsidian](https://obsidian.md) opens a folder of Markdown files as a vault,
and a bundle is such a folder. So you can write in Obsidian and let the
viewer show the result. The page "Compared with Obsidian" of the bundle
**Introducing the OKF Viewer** says what each of the two does better.

# A vault that is a bundle

1. In Obsidian, open **Settings**, then **Files and Links**, and switch
   off **Use [[Wikilinks]]**. New links are then Markdown links, which
   OKF and the viewer read.[^obsidian-links]
2. Keep the bundle in a Git repository and let the viewer read it
   ([Adding a Git repository](../running/git-sources.md)).
3. Fill in `type`, `title`, `description`, `tags` and `generated` as
   properties of each note, and keep an `index.md` per folder
   ([Preparing a bundle](preparing-a-bundle.md)).
4. Check the page **Findings** of the bundle in the viewer after larger
   changes.

# A vault that stays as it is

You can also leave your vault alone and let a converter make the bundle. A
copy of the source code of the viewer holds one in `apps/obsidian-okf`. It
turns wikilinks into Markdown links, properties into front matter and
callouts into alerts, and writes an `index.md` for every folder.

```bash
npm run obsidian -- serve --source <vault>
npm run obsidian -- publish --source <vault> --target <repository> --path <folder>
```

The first command runs a web service that the viewer reads
([Web services, directories and zip files](../running/other-sources.md)). The second writes the bundle into a Git
repository, which suits a vault on your computer and a viewer on a server.

**Every note goes into the bundle** unless it has the property
`publish: false` or lies in a folder you name with `--exclude`. Comments
between `%%` signs stay out. Each run lists what it left out or could not
convert, such as Canvas files and links to missing notes. The `README.md`
beside the converter describes every option. The bundle **Connect Your
Knowledge Sources** leads through the whole way, also with Docker.

[^obsidian-links]: [Obsidian Help, Internal links](https://obsidian.md/help/links)
