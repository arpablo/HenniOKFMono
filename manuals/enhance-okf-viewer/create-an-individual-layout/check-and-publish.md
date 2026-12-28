---
type: Guide
title: Check it and bring it to your readers
description: Look at the right pages, commit the layout, build the image and choose the layout.
tags: [layouts, testing, publishing, docker]
generated: { by: claude-code/2.1.356, at: "2026-12-28T09:55:00Z" }
---

# Look at the pages

`npm run layouts` finds faults in the files. Whether the layout is beautiful
and easy to read, only your eyes can say. Open these pages, each one wide and
as narrow as a phone:

| Page | Look for |
| --- | --- |
| the start page | Is the title easy to read over the picture? |
| a folder and a bundle | Do the tiles and heads fit together? |
| a page with a safety message | Does the message stand out? |
| the search with a word that does not exist | Is the empty page still calm? |
| the settings | Do the photos of OKF suit your colours? |
| the sign-in | Does the form cover the subject of the picture? |
| the welcome page at `/welcome` | Do all chapters look right? |

The bundle Portafilter espresso machine Fina S1 of the examples has safety
messages, for example on its page Descaling. For the settings you need an
account. The viewer prints a token for the first admin when it starts.

Use a second browser too, such as Safari beside Chrome.

# Commit it

The layout is a folder and two files that `npm run layouts` has written. They
belong together:

```bash
git add apps/bundle-viewer/layouts/harbour
git add apps/bundle-viewer/src/lib/layout-files.ts apps/bundle-viewer/src/app/layouts.css
npm run check
git commit -m "Add the layout Harbour"
```

`npm run check` runs all tests of the repository. It takes a few minutes.

# Bring it to your server

A layout is part of the viewer, so your server needs an image that holds it.
The ready image from the internet has only the layouts of the project. On the
server, in your clone with the layout, build your own:

```bash
docker/build.sh -t okf-bundle-viewer
```

Then enter it in `docker/.env` and start the viewer again:

```bash
OKF_IMAGE=okf-bundle-viewer
OKF_PULL_POLICY=never
```

The page "Choosing how to run it" of the bundle **OKF Viewer Documentation**
also says how the repository on GitHub builds the image for you.

# Choose it

Open the settings behind the gear, then **Layout**. The new layout has a card
like the others.

![The page Layout with the cards OKF, Greenhouse, Harbour, Playground and Rhino, Greenhouse marked as chosen](../images/choose-layout.jpg)

The choice applies to everyone at once. Readers who chose a layout for
themselves keep theirs. While no admin has chosen, `OKF_STYLE=harbour` in the
settings of the installation does the same.

An admin can go on from here in the browser. **Customize the layout** makes a
variant with other colours or fonts on the ground of your layout.

# Keep it up to date

Your layout takes everything it does not name from OKF, so new parts of the
viewer look right at once. After an update from the repository run
`npm run layouts`. It writes the two files again and says whether the layout
still keeps the rules. If Git reports a conflict in one of these two files,
the same command solves it, since both are written from the folders.

# Remove it

Choose another layout in the settings first and stop the viewer. Then delete
the folder and write the two files again:

```bash
rm -r apps/bundle-viewer/layouts/harbour
npm run layouts
rm -rf apps/bundle-viewer/.next
```

The last line deletes the memory of the build. Without it the viewer may still
look for the style sheet that is gone, and every page shows an error. The
same can happen when you delete only the `layout.css` of a layout.
