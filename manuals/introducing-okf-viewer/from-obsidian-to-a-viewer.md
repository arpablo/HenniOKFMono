---
type: Article
title: "I Kept My OKF Bundles in Obsidian. Then Version 0.2 Arrived."
description: "How a new open format for knowledge sent me from four years of Obsidian to a viewer of my own, and what the first versions of the OKF Viewer could do."
tags: [okf, obsidian, provenance, origin-story, viewer]
generated: { by: claude-code/2.1.353, at: "2026-12-19T13:00:00Z" }
---

![A steel card cabinet with walnut handles, its lower drawer pulled open, index cards standing in it](images/photo-cabinet.jpg)

A few months ago I came across the [Open Knowledge Format](https://okf.md).
Version 0.1 had just come out. Reading the specification, I got more
excited with every section.

Finally, somebody had written down a normal, boring, shared way to store
knowledge. Not a new app. Not a new database. Just a promise about
folders and text files that people and machines could both rely on.

This is the story of how that promise sent me away from a tool I had
loved for four years, and why I ended up writing a viewer of my own.

# What got me excited

OKF stores knowledge in a [bundle](glossary.md#bundle). A bundle is a
folder of Markdown files, the plain text format that most notes apps
already use. Every folder has an `index.md` that lists what is inside.

The interesting part sits at the top of each file. A short block of
[front matter](glossary.md#front-matter) says what the page is. Here is
the kind of header a page had in version 0.1.

```yaml
---
type: Procedure
title: Descaling the machine
description: How to remove limescale from the boiler and the pipes.
tags: [cleaning, maintenance]
timestamp: 2026-05-28T14:30:00Z
---
```

A person reads that like the label on a folder. A program reads it as
data. It knows this page is a procedure, what it is about and when it last
changed. Nobody has to explain their filing system first.

That was the bit that hooked me. The same files could serve a colleague in
a text editor and an AI agent in a pipeline. And when a better tool comes
along, the knowledge simply moves with you, because it was never locked
inside the tool.

# Obsidian felt like the obvious home

I have worked with [Obsidian](https://obsidian.md) for four years. An
Obsidian vault is a folder of Markdown files. An OKF bundle is a folder of
Markdown files. You can probably guess what I did next.

I started building my bundles as Obsidian vaults, and for version 0.1
that worked well. Obsidian shows the front matter of a note as
**Properties**, a neat little form above the text. Type, title,
description and tags each got their own row. The timestamp showed up as a
date. Links between pages worked. Tags worked.

For a while I had exactly what I wanted. I could write knowledge in my
favourite editor and know that any OKF tool could read it later.

# Then version 0.2 arrived

In July 2026 version 0.2 of OKF came out. It added what the specification
calls a trust layer. A page can now say where its content comes from, who
or what wrote it, and who checked it. People call this kind of
information [provenance](details/provenance.md).

I loved the idea. It answers the question I ask most often about any
page in a wiki. Can I trust this?

Here is a real header from one of the example bundles of the OKF project,
the definition of gross margin at a fictional retailer called Acme. I
shortened it a little.

```yaml
---
type: Metric
title: Gross Margin
generated: { by: reference_agent/gemini-2.5-pro, at: 2026-06-30T14:00:00Z }
verified:
  - { by: human:jsmith@acme, at: 2026-07-01T09:00:00Z }
sources:
  - id: margin-standard
    resource: /policies/margin-standard.md
    title: Cost Allocation & Margin Standard (FY2026)
    last_modified: 2026-06-15T00:00:00Z
---
```

If you do not read YAML every day, that block looks busy. So let me
translate it line by line.

- `generated` says an AI agent wrote the current text on 30 June. It is
  one entry with two parts, who and when.
- `verified` says a person called jsmith checked the page on 1 July. It is
  a list, because a page can be checked many times by different people.
  Each check again has two parts.
- `sources` lists what the page is based on. Here it is a finance policy,
  with its own address, title and date. A page can name many sources, and
  every source is a small record of its own.

The version 0.1 header was like a form where each field holds one value.
A title, a date, a few tags. The version 0.2 header is different. Some
fields now hold a small table. The field `sources` holds a list of rows,
and each row has its own columns.

That difference sounds minor. For my vaults it was not.

# Where Obsidian stopped

Obsidian's Properties know seven kinds of values. Text, list, number,
checkbox, date, date and time, and tags. A list of small records is not
one of them. The Obsidian help lists nested properties under "Not
supported" and recommends the source mode to view them. In source mode
you see the raw YAML, the same text you saw above.

So the most interesting part of a version 0.2 page, the part that tells
you whether to trust it, was exactly the part my favourite tool could
only show me as code. I could read it. But I could not glance at it.

And glancing was the whole point. I wanted to open a page and see at
once that an agent had written it and a person had checked it a day later.
I wanted to click a source and land on it. I wanted to notice when a page
had changed after its last review.

So I asked myself a simple question. What would a tool look like that was built for OKF from the first line?

I decided to find out.

# The first version

The first version of the OKF Viewer was small on purpose. It was a web
application that showed one bundle, and it did five things.

1. It [showed the bundle](details/reading.md). Every page rendered as a readable web page,
   with its front matter turned into something a person can scan.
2. It let me navigate the bundle. The `index.md` files already describe
   the structure of a bundle, so the viewer turned them into a table of
   contents.
3. It had a [tag cloud](details/tags-and-types.md). Every tag of every page, larger the more pages
   carry it. One look tells you what a bundle is about.
4. It had a type cloud. The same idea for the types of the pages, such
   as Procedure, Definition or Metric. A manual and a data dictionary look
   very different here.
5. It had a [simple search](details/search.md) over titles, descriptions, tags and text.

![The tag cloud of the OKF Viewer, with larger words for the tags that more pages carry](images/tags.png)

That was enough to read my bundles the way I wanted. It was not enough
for long.

# One bundle was never going to be enough

Knowledge does not come in one bundle. I had bundles for my own projects,
the example bundles of the OKF project, and manuals I wrote to test the
format. They lived in different places. Some sat in folders on my
computer. Others were in Git repositories on GitHub or on a Gitea server.

So the second big step was a library of many bundles. The viewer reads a
list of [sources](details/sources-and-folders.md). A source can be a
directory on the computer that runs the viewer, or a repository on GitHub,
Gitea or any other Git host. A source holds one bundle, or a whole
collection of them.

Once you have twenty bundles, you need some order. So the viewer got
[folders](glossary.md#folder). The admin of the viewer groups the bundles
into folders, right in the app. A bundle can sit in several folders at
once. The espresso machine manual can live in "Machines" and in "Examples"
without being copied. Folders only order the library. They never change a
bundle.

![The start page of the OKF Viewer with the folders of the library as tiles, each with its own image](images/start-page.png)

That change rippled through everything else. A tag cloud of one bundle is
easy. But what should the tag cloud show when you look at a folder?

I settled on a simple rule. The viewer works in the context you chose.

- On the start page, tags, types and the search cover **every bundle** in
  the library.
- In a folder, they cover **every bundle in that folder** and its
  subfolders.
- In a bundle, they cover **that bundle**.

So when you open the folder "Machines" and click a tag, you see the pages
with that tag from all the machine manuals, and nothing from the finance
examples. The [details on navigation](details/navigation.md) show how
this looks.

# A graph, borrowed from Obsidian

There was one thing from Obsidian I really missed. The graph view.

In Obsidian you can see your notes as dots and your links as lines, and
the shape of your knowledge appears in front of you. Busy hubs, lonely
pages, clusters you did not plan. I wanted that for bundles too.

So the viewer got a [graph](details/graph.md). Every page of a bundle is a
dot, coloured by its type. Every link is a line. A click on a dot opens
the page. Each page also has a small local graph that shows only its
neighbours.

![The graph of an espresso machine manual, with pages as coloured dots and links as lines](images/graph.png)

A manual shows its shape at a glance. The chapters become hubs, the
procedures sit around them, and a page without any links stands apart.
That lonely page is often the one worth a second look.

# Where it went from there

At this point the viewer did what I had set out to build. People could
read a library of OKF bundles, see who wrote and checked each page, and
find their way around by folder, tag, type, search and graph.

But OKF promised knowledge for people and machines. So far I had only
built the half for people. The [second article](agents-and-search.md)
tells how AI agents got their own door into the same library, and why
that forced me to rethink the search.

# What is open

The viewer shows provenance. It cannot create it. Someone still has to
record who wrote a page and who checked it, and an empty field cannot
tell you whether a review never happened or nobody wrote it down.

If you want to try it, the [installation](details/installation.md) takes a
few minutes and comes with the example bundles of the OKF project.

# Thank you for reading

Thank you for coming along this far. If you keep your own notes in
Obsidian, or in any folder of Markdown files, I hope this showed you what
a shared format can add to them.

If you try the viewer with your own bundles, I would be glad to hear what
worked and what did not. The [second article](agents-and-search.md) picks
up where this one stops.
