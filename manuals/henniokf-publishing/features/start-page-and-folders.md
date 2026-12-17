---
type: Guide
title: Start page and folders
description: The start page with the bundle in focus, the tiles of folders and bundles, the pages of folders, the welcome page and the page about the viewer.
tags: [publishing, features, start-page, folders]
generated: { by: claude-code/2.1.347, at: "2026-12-17T16:00:00Z" }
---

# The start page

The start page is the front door of your library. From top to bottom it
shows

1. a dark head with the **title of the library**, which you set under
   the gear, then **Folders**, and a line that counts the bundles, such
   as "6 bundles in the Open Knowledge Format",
2. in the same head a large **search field** that searches every bundle,
   with a line "Try" that names one bundle as an example,
3. the **bundle in focus**, if you chose one, as a small card with its
   cover in the same head, beside the search,
4. the **folders** of the top level as tiles, with the two links
   **Folders** and **All bundles** beside the heading, which switch
   between the folders and one flat list of every bundle,
5. the **bundles** that stand in no folder, as tiles.

![The start page with the folders of the library](../images/start-page.png)

A viewer with exactly one bundle, no folder and no bundle in focus skips
the start page and opens that bundle at once. A viewer without any bundle
says that no bundle has been added yet.

# Tiles of folders and bundles

A tile shows a picture, a name, what is inside and the extent.

| Tile | Shows | Picture |
| --- | --- | --- |
| folder | the first names of its subfolders and bundles, and the extent, such as "1 folder · 2 bundles" | the cover image you uploaded for the folder, else the photo of a folder |
| bundle | the `description` of the cover page, and the number of pages | the first image that the cover `index.md` links, else a drawn cover with the initials of the title |

A short `description` and a cover image make a bundle easy to recognise
among many.

# The bundle in focus

One bundle can stand **in focus** for everyone. It appears as a small
card in the head of the start page, with its cover, the label "In
focus", its title, the start of its description and the link **Open
bundle**. The line "Try" under the search field gives way to it. A reader who keeps a
reading history also gets a line **Continue reading** with the page they
read last.

An admin chooses the bundle in focus in two ways.

- On the page **Settings**, under **Featured bundle**, choose a bundle
  and **Apply for everyone**. A new choice replaces the old one.
- On the start page of a bundle, beside the path at the top, the button
  **Feature on home page** puts that bundle in focus. **Remove from home
  page** takes it away. Who sees the bundle, its folders, its sources and
  its plugins are set in the settings.

![The start page with a bundle in focus](../images/featured.png)

Use it for what newcomers should read first, or for a new edition.

# Pages of folders

Each folder has a page of its own at `/folders/<id>`. It shows the way to
the folder, its subfolders and its bundles, and a search field that
searches only this folder and its subfolders. Its tag cloud covers only
its bundles. The address can be handed to a group of readers, such as a
team that needs only some of your bundles.

![A folder with its bundles](../images/folder.png)

# The welcome page

`/welcome` introduces the viewer to someone who has never seen it. It
explains reading, trust, finding, sources, agents and layouts in short
chapters, with a small demonstration of the three trust tiers. It ends
with "Where do you start?" and a way in for readers, admins and agents.

![The welcome page](../images/welcome.png)

A browser that opens the start page for the first time is led to the
welcome page once. A cookie remembers that, without any personal data.
The **i** in the header and the link **Introduction** lead there later.

# The page about the viewer

The link "About this viewer" at the foot of every page leads to `/about`.
It lists every bundle with its conformance to OKF, the sources, the
folders, and the bundles that have findings. Readers see it too, so it
shows the state of your library openly.

![The page about the viewer](../images/about.png)
