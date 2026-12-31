---
type: Article
title: "OKF Made Me Build My Own Viewer"
description: "Part 1 of 7. How a new open format sent me from four years of Obsidian to a viewer of my own, and how it answers the question I ask about every page. Can I trust this?"
tags: [okf, obsidian, provenance, trust, origin-story, viewer, series]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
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

*This is part 1 of a series of seven articles on the OKF Viewer. Each part
can be read on its own. Together they follow the viewer from one folder
of Markdown files to a library that people and AI agents share.*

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

1. It [showed the bundle](details/reading.md). Every page rendered as a
   readable web page, with pictures, tables and links that work.
2. It let me navigate the bundle. The `index.md` files already describe
   the structure of a bundle, so the viewer turned them into a table of
   contents.
3. It had a [tag cloud](details/tags-and-types.md). Every tag of every
   page, larger the more pages carry it. One look tells you what a bundle
   is about.
4. It had a type cloud. The same idea for the types of the pages, such
   as Procedure, Definition or Metric. A manual and a data dictionary look
   very different here.
5. It had a [simple search](details/search.md) over titles, descriptions,
   tags and text.

![A page of an espresso machine manual in the OKF Viewer: the contents of the bundle on the left, the type and tags of the page under its title, then its text](images/concept-page.png)

None of that was new. Any wiki can do it. The part I had actually built
the viewer for came next.

# A badge for the question I ask most

Remember the header with `generated`, `verified` and `sources`? The viewer
reads those fields and turns them into one word below the description of
the page. OKF calls it the [trust tier](glossary.md#trust-tier).

![The head of the page Gross Margin with the badge Human-reviewed below its description](images/trust-reviewed.png)

The rule behind the badge is short. Did anyone check the page after its
last change? If a person did, the page is human-reviewed. If only a team
or an automated process did, it is machine-confirmed. If nobody did, it
is unverified.

![How the viewer turns the front matter of a page into one of three badges](images/infographic-trust.png)

The words "after its last change" carry the whole idea. Rewrite a page
the day after its review, and the badge drops back to unverified until
someone reads the new text. That is exactly what I could never see in
Obsidian.

A click on the badge opens the [provenance](details/provenance.md) of the
page. Who wrote it and when, every check, and every source with its own
title and date. The busy block of YAML from above becomes a panel you can
read in a few seconds.

![The panel Page details with the provenance of Gross Margin, its checks and its sources](images/trust-provenance.png)

# Pages have a life, too

OKF also lets a page say where it stands. A draft is not final yet. A
deprecated page is kept for links and history, and it can name the page
that replaces it. A date called `stale_after` says when a page is due for
another look.

The viewer shows each of these as a mark. A deprecated page gets a banner
that leads straight to its replacement.

![A deprecated page with its banner and the link to the page that replaces it](images/deprecated-page.png)

I was careful with one thing. These marks advise. The viewer never hides a
page because it is old or unverified. Due for review never means wrong,
and the reader decides what to do with the information.

# Two promises I made early

Two rules run through every version of the viewer, from the first one
on.

The viewer never changes a bundle. You write pages with any editor you
like, Obsidian included, and the viewer only reads them. A page of its own
[compares the two](details/obsidian-compared.md).

The viewer never refuses a bundle either. A page with a broken link or a
missing field still shows. What does not follow OKF becomes a
[finding](glossary.md#finding), listed on a page of its own with a short
code and an explanation.

![The findings of a deliberately faulty bundle, each with its code and severity](images/findings.png)

Real bundles are rarely perfect, and a viewer that refuses them helps
nobody. A list of what to fix helps a lot.

# What is open

The viewer shows provenance. It cannot create it. Someone still has to
record who wrote a page and who checked it, and an empty field cannot
tell you whether a review never happened or nobody wrote it down.

If you want to try it, the [installation](details/installation.md) takes a
few minutes and comes with the example bundles of the OKF project.

# Thank you for reading

Thank you for coming along on the first leg of this journey. You went with
me from the excitement about a plain text format to a viewer that answers
the one question I ask about every page.

My viewer showed one bundle well. But one bundle was never going to be
enough. My knowledge lived in folders on my computer, in repositories on
GitHub and on a Gitea server, and I wanted all of it in one place. In
[part 2](a-library-of-bundles.md) the viewer grows into a library, and a
small question about a tag cloud turns out to shape everything else.
