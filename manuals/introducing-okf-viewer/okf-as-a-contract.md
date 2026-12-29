---
type: Article
title: "OKF Is a Contract. You Don't Have to Write in It."
description: "Part 3 of 6. Why knowledge can stay in a table or in Obsidian and still show up in the OKF Viewer, how a few lines set up the two converters, and what they cannot do yet."
tags: [okf, contract, converters, csv, obsidian, sources, series]
generated: { by: claude-code/2.1.358, at: "2026-12-29T09:32:00Z" }
---

![A brushed steel rail with three different steel containers, a tray with a grid, a tall holder and a round tin, each hanging on the same walnut connector](images/photo-contract.jpg)

Somewhere in your company there is a table with all the software you use.
One row for each tool, with a purpose, an owner and a date of the last
review. Someone keeps it in Excel, and it works.

Now imagine telling that person to rewrite the table as forty Markdown
files with YAML at the top. They will smile politely and go on using
Excel.

They are right. A table is a good place to maintain a list. It is a poor
place to read one, to comment on a row, or to let an AI agent look up who
owns what.

This article is about having both. The knowledge stays where it is
written, and readers still get everything the OKF Viewer can do.

*This is part 3 of a series of six articles on the OKF Viewer. You can
read it on its own. [Part 1](from-obsidian-to-a-viewer.md) tells why the
viewer exists, and [part 2](a-library-of-bundles.md) how it grew into a
library with many sources.*

# Two programs that never meet

When you hear "Open Knowledge Format", you probably think of a format to
write in. It is one. You can open an editor, write a page with a few
lines of front matter, and you have written OKF.

But a format can also be an agreement between two programs. A calendar
file works like that. An airline sends one, your calendar opens it, and
hardly anybody types one by hand. The two programs know nothing about
each other. They only agree on the file in the middle.

OKF can play the same part for knowledge. On one side stands a
[producer](glossary.md#producer), which knows where the knowledge comes
from. On the other side stands a [consumer](glossary.md#consumer), such as
the OKF Viewer, which knows how to show it. The bundle between them is the
[contract](details/contract.md).

![Producers such as a table, an Obsidian vault or a tool of your own hand over an OKF bundle, and consumers such as the OKF Viewer read it](images/infographic-contract.png)

The contract is short. Knowledge arrives as a folder of Markdown pages.
Every page says what type it is. Links are ordinary links. Who wrote a
page and who checked it stand in fixed fields.

Whoever keeps to that has done their part. The viewer does not ask
whether a person, a script or a database wrote the page.

# The small program in between

So your team can keep its own format. What you need is a
[converter](glossary.md#converter), a small program that reads the format
you write in and hands over OKF.

The converter needs no search, no graph, no comments, no accounts and no
door for AI agents. All of that already stands on the other side of the
contract. The same holds in the other direction. When the viewer learns
something new, every converted bundle gets it, and no converter changes.

I built two of them to test the idea. One is almost boring. The other is
not.

# A table becomes a small website

The boring one reads a CSV file. Every spreadsheet program can save one.
Each row becomes a page.

Here are three rows of a software list for an invented company, with the
columns that matter here.

```csv
name,category,purpose,owner,status,replaced_by,last_reviewed
Slack,Communication,Team chat,Anna Miller,active,,2026-11-03
Zoom,Communication,Video calls,Ben Carter,active,,2026-10-20
Skype,Communication,Video calls,Anna Miller,retired,Zoom,2026-05-12
```

And this is the row for Skype once the viewer shows it.

![The page Skype in the OKF Viewer, marked as deprecated, with a link to Zoom and the badge Human-reviewed](images/csv-page.png)

Look at what happened to a single line of a table. The category became a
folder. "Retired" became a notice that the page is deprecated. The cell
with "Zoom" became a link to its replacement. The owner and the date
became the badge Human-reviewed from [part 1](from-obsidian-to-a-viewer.md).

None of that was missing in the table. It was all there, squeezed into
cells. The converter only says what the cells mean, and the viewer does
the rest.

The full example list has 26 tools. It becomes a bundle of 37 pages, with
one map by task and one by owner. How little it takes to set this up
comes in a moment.

# A vault is a different animal

The other converter reads Obsidian, where this whole series began. An Obsidian
[vault](glossary.md#vault) is a folder of Markdown files, and OKF is a
folder of Markdown files. How hard can it be?

Harder than a table. Obsidian has habits of its own, and most of them are
lovely until another program has to understand them.

- A link such as `[[Tomato]]` names a note without saying where it lies.
  The converter has to look through the whole vault to find it.
- An image or a whole note can be placed inside another one with
  `![[Tomato]]`.
- Coloured boxes, highlighted words, hidden remarks and tags in the middle
  of a sentence are written in ways plain Markdown does not know.
- Every vault has its own properties. One person writes `status`, another
  `state`, a third nothing at all.
- And some notes are nobody else's business.

The converter handles these. It turns links into real paths, boxes into
the alerts of the viewer and highlights into bold text. It removes the
hidden remarks and leaves out every note with `publish: false`. The
properties stay with the page, under a name that says where they came
from.

![A note about Niklas Luhmann's slip box in the OKF Viewer, with the contents taken from a map in the vault](images/obsidian-note.png)

This page was a note in a vault about Niklas Luhmann's slip box. The
contents on the left come from a note called Home, where the author had
sorted the links under a few headings. The viewer reads that note as a
[map](details/maps.md) and leads you through the notes in its order.

The vault itself stays untouched. Its author goes on writing in Obsidian
and never has to think about OKF. The
[details on vaults](details/obsidian-vaults.md) list what becomes of each
element.

# You explain it once, in a small file

A converter knows its format. It cannot know that your column `purpose`
is a good description, or that the folder Templates should stay private.

So you tell it, in a small text file that lies next to your table or in
your vault. There is nothing to program. Each line answers one question
about your material, and you leave out the questions you do not care
about.

You can even start without the file. Both converters then use sensible
defaults, and you see your own pages before you have set up anything.

# Setting up the table

Without a file, the first column becomes the title of a page and the other
columns are listed below it. For our three tools that already works.

Three lines make it nicer. Save them as `csv-okf.json` beside the table.

```json
{
  "title": "name",
  "folder": "category",
  "description": { "columns": ["purpose"] }
}
```

Read it aloud and you have understood it. The title is in the column
`name`. The folder is in the column `category`. The description is in the
column `purpose`. On the right stand the names from the first line of your
own table.

Now the retired tools. The table says "retired" and OKF says "deprecated",
so the file needs a tiny dictionary. While we are at it, we ask for a map
that sorts the tools by owner.

```json
{
  "title": "name",
  "folder": "category",
  "description": { "columns": ["purpose"] },
  "maps": [{ "title": "Software by owner", "groupBy": "owner" }],
  "provenance": {
    "status": ["status"],
    "statusMap": { "active": "stable", "retired": "deprecated" },
    "supersededBy": ["replaced_by"]
  }
}
```

Skype is now marked as deprecated and leads to Zoom. The table itself has
not changed by a single character.

The badge Human-reviewed takes a few more lines, which say who reviewed a
row and when. The page [The control file](details/control-file.md) has
the complete file, ready to copy.

# Setting up the vault

The vault needs even less, because a note already has a title, a folder
and a text. Without a file, every note becomes a page, except those with
`publish: false`.

In the slip box two things were left to say. The templates are no
knowledge, and the note Home is the way in. This is the whole
`obsidian-okf.json`, saved in the root of the vault.

```json
{
  "exclude": ["Templates"],
  "maps": { "files": ["Home.md"] }
}
```

Two lines, and 33 notes become a bundle with a map to guide the reader.

Perhaps you would rather share a few notes than leave out a few. Then turn
it around.

```json
{
  "convert": "marked",
  "marks": { "tags": ["public"] }
}
```

From now on only notes with the tag `public` go along. You decide about
each note while you write it, in Obsidian, with a tag.

# One command, and no harm in a typo

With the file in place, one command does the work. Here it is for the
table and for the vault.

```bash
npm run csv -- publish --source <folder> --target <empty-folder>
npm run obsidian -- publish --source <vault> --target <empty-folder>
```

You need a copy of the project and Node.js for that, and the
[details on tables](details/csv-tables.md) and
[on vaults](details/obsidian-vaults.md) say more. Your table and your
vault are only read.

What if you mistype something? Write `categorie` instead of `category`,
and the converter stops, writes nothing and tells you why.

```text
csv-okf.json: the table has no column "categorie", only name, category, purpose, owner, status, replaced_by, last_reviewed.
```

Correct the word, run it again, done. You can build up the file like this,
one line at a time, and look at the result after each step.

The file stays with the table or the vault, so you explain your material
only once. Every later run follows the same rules.

# How the pages reach the viewer

A converter can write its bundle into a Git repository, which the viewer
already knows as a source. Or it runs as a small web service, and the
viewer asks it for news. That is a fourth kind of source next to the three
from [part 2](a-library-of-bundles.md).

Either way there is one direction. You change the table or the note, the
converter runs, and the page changes. The comments of your readers stay in
the viewer. Nobody edits the converted page, because the next run would
write over it.

# What you can do with it today

A few uses make sense to me already.

- **The lists of a company.** Software, devices, suppliers or contacts for
  emergencies. Anything where a row has an owner and a date of review.
- **A glossary kept in a spreadsheet.** One row for each term, and readers
  can search it and comment on a definition.
- **The public part of a private vault.** You mark the notes you want to
  share, and only those go along.
- **Course notes or a reading list.** You write in Obsidian, and your
  readers need nothing but a browser.
- **Notes for an AI agent.** Converted pages can be searched and read over
  the same door as every other bundle. An agent can answer "who looks
  after Zoom?" without ever opening the table.

And if your knowledge lives somewhere else, a converter of your own is a
manageable piece of work. The one for tables and the one for Obsidian
share a framework that does everything except understand the format.

# What is open

This is a first version, and it shows.

The converter for Obsidian reads notes, not everything Obsidian can hold.
A Canvas is left out. So are Bases and drawings made with Excalidraw.
Lists that a plugin such as Dataview builds on the fly do not run. Their
query stays on the page as a block of code. If your vault lives from such
lists, the result will disappoint you today.

Images lose the size you gave them. A link to a single paragraph leads to
the page, not to the paragraph.

The converter for tables reads one CSV file at a time and no Excel files.
When you rename a row, its page gets a new address, and comments on the
old one stay behind.

Both run from the command line. There is no button in the viewer that
says "import my vault". I tried them with example data and small vaults,
not with ten years of somebody's notes.

# Thank you for reading

Thank you for reading part 3. I hope you now look at that one table in
your company with slightly different eyes. It may be closer to a small
library than you thought.

But think about what just happened. A list that sat on one person's
drive now stands in a viewer with an address. So do the notes from a
private vault. Who is allowed to see them? And where does a reader write
"Zoom is not ours anymore"? In [part 4](roles-and-visibility.md) the
library gets doors, keys and a way for readers to talk back, right at the
paragraph they mean.
