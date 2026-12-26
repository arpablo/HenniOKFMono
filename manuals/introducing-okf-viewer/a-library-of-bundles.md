---
type: Article
title: "One Bundle Was Never Going to Be Enough"
description: "Part 2 of 6. How the OKF Viewer grew from one bundle into a library, with sources on disk and in Git, folders, a search that knows where you are, and a graph."
tags: [okf, library, sources, git, folders, search, graph, series]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

![A brushed steel shelf with a long row of steel binders with walnut handles, and two binders standing apart as a group of their own](images/photo-library.jpg)

Knowledge does not come in one bundle. I had bundles for my own
projects, the example bundles of the OKF project, and manuals I wrote to
test the format. Some sat in folders on my computer. Others lived in Git
repositories on GitHub or on a Gitea server.

My viewer showed one of them at a time. Every other bundle meant another
start, another address, another browser tab.

This article tells how the OKF Viewer became a library. And how a small
question about a tag cloud ended up shaping the whole application.

*This is part 2 of a series of six articles on the OKF Viewer. You can
read it on its own. If you want the backstory, [part 1](from-obsidian-to-a-viewer.md)
tells why I built a viewer for the Open Knowledge Format at all, and how
it shows whether a page can be trusted.*

# A list of places

The first step was to stop thinking in bundles and start thinking in
places. The viewer now reads a list of [sources](details/sources-and-folders.md).
A source says where bundles live.

| Source | What it is |
| --- | --- |
| A directory | a folder on the computer that runs the viewer, read where it lies |
| A zip file | an archive, unpacked whenever it changes |
| A Git repository | GitHub, Gitea or any other Git host, fetched over HTTPS |

A source can hold one bundle or a whole collection, with one bundle per
subfolder. A Git source can point to a branch, a tag or a path inside the
repository. So the twelve example bundles of this project come from one
source, and a single manual from another. A fourth kind of source, a web
service, joins in [part 3](okf-as-a-contract.md).

![The page Sources in the settings of the admin, with the directories of the library and the form for a Git repository](images/sources.png)

The admin adds a Git source right in the browser. Tokens for private
repositories never pass through that form. The form only asks for the name
of an environment variable on the server, and the secret stays there.

# A library that keeps up

A library is only useful if it is current. When someone opens a page, the
viewer checks its sources, at most once a minute. For a Git source it asks
for the latest commit first and fetches only when there is a new one.

So the way to change a page stays the same as before. Edit the Markdown
file, commit, push. Within a minute the new text is online. The viewer
still never writes a single byte into a bundle.

When a fetch fails, the last good state stays online and the reason shows
up as a finding. A broken network at night does not empty the library.

# Folders, like shelves

With twenty bundles on one page, you need some order. So the viewer got
[folders](glossary.md#folder). The admin creates them in the settings, up
to three levels deep, and gives each one an image of its own.

![The start page of the OKF Viewer, with the library in its head and the folders as tiles with their own images](images/start-page.png)

One decision mattered from the start. A bundle can sit in several
folders at once. The espresso machine manual can stand in
"Machines" and in "Examples" without being copied. Folders only order the
library. They grant no rights and never touch a bundle.

![How sources fill the library and folders give it order](images/infographic-library.png)

# The question that shaped everything

Then came the small question. A tag cloud of one bundle is easy. But what
should the tag cloud show when you look at a folder?

I settled on a simple rule. The viewer works in
the context you chose.

- On the start page, tags, types and the search cover every bundle in the
  library.
- In a folder, they cover every bundle in that folder and its subfolders.
- In a bundle, they cover that bundle.

So when you open the folder "Machines" and click a tag, you see the pages
with that tag from all the machine manuals, and nothing from the finance
examples. The [details on navigation](details/navigation.md) show how
this looks.

That rule sounds obvious. It turned out to touch every page of the
application. Every view had to know where it stands, and every link had
to carry that place along.

# A search that knows where you are

The [search](details/search.md) follows the same rule. On a page of a
bundle, it searches that bundle first. In a folder, that folder. Under
**Search in** you can tick any mix of folders and bundles, and each one
shows how many hits it has.

![The search page with its hits, the scope Search in and the button Filter](images/search-results.png)

The search suggests titles while you type and finds words by their
beginning, so "clean" also finds "cleaning". A filter narrows the hits by
type, status, trust tier and review date. One switch, **Current only**,
leaves out deprecated pages and shows their replacement instead.

That last filter is where part 1 pays off. The search knows what OKF
knows. A retired definition does not crowd out the current one.

# A home for every bundle

Each bundle also got a start page of its own. Its cover sits beside the
title, the contents are laid out as numbered chapters, and a column on the
right shows the numbers of the bundle and its tools.

![The start page of an espresso machine manual, with its cover, its chapters and the column with pages, concepts and its conformance with OKF](images/bundle-start-page.png)

The small line at the bottom of that column reads "Conformant with OKF
0.3", or it counts the findings. You learn at a glance how well a bundle
follows the format, before you read a single page.

# A graph, borrowed from Obsidian

There was one thing from Obsidian I really missed. The graph view.

In Obsidian you see your notes as dots and your links as lines, and the
shape of your knowledge appears in front of you. Busy hubs, lonely
pages, clusters you did not plan. I wanted that for bundles too.

So the viewer got a [graph](details/graph.md). Every page of a bundle is a
dot, coloured by its type. Every link is a line. A click on a dot opens
the page. Each page also has a small local graph in its details that shows
only its neighbours.

![The graph of an espresso machine manual, with pages as dots coloured by type and links as lines](images/graph-scp.png)

A manual shows its shape at a glance. The chapters become hubs, the
procedures sit around them, and a page without any links stands apart.
That lonely page is often the one worth a second look, because nobody
points to it.

# What is open

The viewer is tested with small bundles and in Chromium only. The
example library holds 21 bundles with about 760 pages, and nobody has
tried one ten times that size. Fetching from GitHub and Gitea is tested against local
repositories, not over the network with a token. A folder orders bundles,
but not the pages inside them.

If you want to see a library for yourself, the
[installation](details/installation.md) brings one with the example
bundles of the OKF project, already sorted into folders.

# Thank you for reading

Thank you for staying with me through part 2. The viewer now held a whole
library, kept itself current and let you find your way by folder, tag,
type, search and graph.

Every bundle in it had one thing in common. Someone had written it in OKF.
But most knowledge is not written that way. It sits in spreadsheets, in
Obsidian and in tools whose owners have no plans to switch. In
[part 3](okf-as-a-contract.md) it stays right there, and a table with
three rows turns into pages with links, reviews and a trust badge.
