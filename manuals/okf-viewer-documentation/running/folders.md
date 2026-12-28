---
type: Guide
title: Folders and the library title
description: Naming the library and sorting bundles into folders with descriptions, cover images and layouts.
tags: [folders, library, title]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:55:00Z" }
---

# Shelves for your bundles

Twenty bundles on one page are hard to scan. Folders bring order, like
shelves in a library. Each one gets an image of its own, and a bundle can
stand on as many shelves as you like.

# The title of the library

The title of the library stands in the header, on the start page and in
the tab of the browser. It is set at the top of **Folders**. Left empty,
the viewer is called OKF Viewer. A library file may bring a title of its
own, and a copy seeded earlier keeps the title it had then.

# What folders do

Folders only order. A bundle may stand in any number of folders or in
none, and stays the same bundle. The start page shows the folders of the
top level and the bundles in no folder. Each folder has a page of its own
with a search field, a tag cloud and an address, which you can hand to a
group of readers.

# Keeping folders

The gear, then **Folders**, shows every folder as a tree with its extent.

![The folders and the form for a new one](../images/folders.png)

- **Create** a folder from a name and a place: the top level or below
  another folder. At most three levels and 200 folders. Names are unique
  among siblings.
- A folder's own page **renames** it, takes a **description** of
  one line, **moves** it, takes a **cover image** (JPEG, PNG or WebP, up to 10 MB) and a **layout**, chooses its **bundles** from
  those of the library with a filter, and **deletes** it with its
  subfolders. A bundle that left the library can be removed from it.

The description stands on the tile and on the page of the folder. Without
one the tile names what is inside.

A folder without a cover image shows the photo of a folder. A bundle
shows the first image of its cover page. Without one it shows two letters of
its title, over the picture of the layout or a coloured ground.

# A layout for a folder

A folder of recipes may look like a cookbook while the manuals beside it
stay plain. Under **Layout** on the page of the folder you choose one of the
shipped layouts or one of your own.

- It applies to the page of the folder and to everything in its bundles:
  their pages, the reader, the graph, their tags and types.
- Subfolders take it over until they have a layout of their own.
- The start page, the search and the settings keep the general layout.
- It comes before the layout a reader chose for themselves. The page
  **Layout** tells them so.
- A bundle that stands in several folders takes the layout of the first of
  them in the list that has one.
- A bundle can [name a layout itself](../writing/preparing-a-bundle.md#a-layout-for-the-bundle),
  which then comes before that of its folder.

When a layout is deleted, its folders show the one of the folder above, or
the general one. Their page of settings marks it as no longer there.

The look changes on the way from one folder to another. Give a layout only
to folders with a character of their own.

# Folders in the start configuration

Folders with their descriptions, cover images, layouts and bundles can also be written into the library file
with which the viewer starts, as a list or as an outline of folders and
subfolders; [The start configuration](../installing/start-configuration.md)
shows how. On the first start they become the folders kept here, and from
then on they are changed on this page.
