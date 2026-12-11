---
type: Article
title: "Same page, new place, same name"
description: "Why I wrote the OKF Structured Concept Profile, a small and optional extension of the Open Knowledge Format. What it adds, what it is good for in the OKF Viewer and for AI agents, and why it does not make OKF complicated."
tags: [okf, profile, identity, agents, knowledge]
generated: { by: claude-code/2.1.345, at: "2026-12-11T09:30:00Z" }
---

![Two espresso machines of brushed steel side by side, the same walnut tag with the number 4827 hanging on both](images/photo-two-machines.jpg)

This is the third part of a series on the OKF Viewer. The
[second part](extensions.md) split the viewer into a core for plain OKF
and four extensions, and the profile is one of them. The
[first part](article.md) ended with an open question. A comment hangs on the bundle and the path of a page. Move the
page into another folder, rename its file, and the comment has lost its
place. The page is the same. Only its address changed.

Every tool that keeps something *about* a page has to answer that
question. Comments, ratings,
bookmarks, links from another bundle and the notes an AI agent keeps
between two conversations all hang on the page. In the
[Open Knowledge Format](glossary.md#okf) a page has exactly one name,
its path. When the path changes, everything that hung on it falls off.

So I wrote a profile for OKF. It is called the
**OKF Structured Concept Profile**, SCP for short. It is small, it is
optional, and a bundle that uses it is still a plain OKF bundle for every
reader. This article explains why I started it, what it adds, what it is
good for in the OKF Viewer and for agents, and why I think it does not
make OKF complicated.

# Why I started

Three things came together within one day.

**The comment that got lost.** The OKF Viewer anchors a comment at its
paragraph, so that it survives edits of the text around it. But when a
page moves, the anchor moves with nothing. I did not want to solve that
inside the viewer with some clever guessing. The bundle itself should
say which page is which.

**Two machines, one manual.** My favourite example is the manual of an
invented espresso machine, the Fina S1. I added a variant, the Fina S2,
which heats with a steam boiler in place of a thermoblock. Its manual has
the same 32 pages. Twelve of them say word for word the same as in the
Fina S1, such as daily cleaning, making espresso and the water tank. The other
twenty differ, sometimes in a whole procedure, sometimes only in the name
of the machine. For plain OKF these are 64 unrelated pages in two
bundles. For a reader they are obviously not.

**Translations.** The English manual of the Fina S1 is a translation of
a German one. OKF has no key for the language of a page, and two files
are always two concepts. A German page and its English translation have
nothing that ties them together.

All three questions have the same answer. A page needs a name that does
not depend on where it lies.

# What the profile adds

OKF calls the unit of knowledge a [concept](glossary.md#concept). It is
a Markdown page with front matter and a `type`. The profile gives a
concept up to four things, all in one block of the front matter under the
key `x-okf-scp`.

| Key | What it says |
| --- | --- |
| `id` | the [concept id](glossary.md#concept-id), a lasting name for the concept, written as a URN |
| `revision` | the [revision](glossary.md#revision), a number that goes up when the meaning changes |
| `lang` | the language of the page, where it differs from the bundle |
| `relations` | [relations](glossary.md#relation) to other concepts, such as contains, supersedes, variant-of, requires and see-also |

The root `index.md` of the bundle says that the profile is used, and in
which language the bundle is written.

```yaml
---
okf_version: "0.3"
title: Portafilter espresso machine Fina S2 (SCP)
x-okf-scp:
  profile: "0.2"
  lang: en
---
```

And this is the page Descaling of the Fina S2. Its text differs from the
Fina S1, so it is a concept of its own, and it says that it is a variant
of the page of the Fina S1. For this article I write the ids as readable
names. Why the example bundles use another form comes
[further down](#why-a-uuid-anyway).

```yaml
---
type: Procedure
title: Descaling
description: The descaling programme step by step, with amounts and duration.
x-okf-scp:
  id: urn:fina:s2:descaling
  revision: 1
  relations:
    variant-of: [urn:fina:s1:descaling]
---
```

That is the whole profile, seen from the author's side. There is no new
file, no new syntax in the text and no new meaning for a key of OKF.

# Still plain OKF

In my first article I wrote that I had extensions of the format removed
again on the first day, and that the OKF Viewer reads OKF as the
standard defines it. I still think that was right. So how does a profile
fit?

OKF itself has a door for this. A producer may add extension keys that
begin with `x-`, at any level, and a reader must never reject them. The
profile uses exactly one such key, `x-okf-scp`, named the way OKF asks
for extension keys. Everything else lives inside that one block.

The consequence is the part I like best. A reader that has never heard
of the profile shows the bundle as it always did, with the block as one
more entry in the front matter. A reader that knows the profile gets
more out of the same files. Nobody has to convert anything, and no
bundle stops working anywhere.

# Five ideas, each small

## A name that lasts

The concept id is a [URN](https://www.rfc-editor.org/rfc/rfc8141), a
standard form for names that are not addresses. It consists of `urn:`,
a namespace and a name in it, such as `urn:fina:daily-cleaning`. The id
is given once, when the concept is made, and then never changes. It
stays when the file moves, when it is renamed, when the text is reworded
and when the page is copied into another bundle.

Because a URN names one thing everywhere, the id works across bundles.
The twelve shared pages of the two espresso machines carry the same id
in both manuals. A reader that knows the profile can see at once that
"Daily cleaning" of the Fina S2 *is* "Daily cleaning" of the Fina S1,
because both say `urn:fina:daily-cleaning`.

### Why a UUID anyway

Readable names are pleasant in an article. In a real bundle I recommend
something duller, namely `urn:uuid:` followed by a random UUID, such as
`urn:uuid:cbee3cdc-af03-4f72-9a09-046ea54ed238`. That is what the
example bundles use, and there are good reasons for it.

- **A readable name says something, and what it says goes stale.**
  `urn:fina:s1:descaling` names the machine and the topic. When the
  page is shared with the Fina S2, or the procedure is renamed to
  "Descaling programme", the id lies. Then someone wants to fix it, and
  changing an id is exactly what must never happen.
- **A readable name invites a reader to guess.** The profile says an id
  is opaque, so no program may read a folder, a product or an order out
  of it. A UUID makes that obvious.
- **Readable names collide.** Two teams that never met can both choose
  `urn:fina:descaling`, and the profile is built for bundles to meet. A
  random UUID is unique without anyone coordinating anything.
- **Nobody has to invent a name.** A tool, or an AI agent, writes a UUID
  in a millisecond when it makes the page. Nobody argues about
  spelling.

Readable URNs are still allowed. If your organisation already has a
managed scheme of document or article numbers, use it. It is unique,
and nobody will rename it. Everyone else is better off with `urn:uuid:`.

## A number for the meaning

OKF already says *when* a page changed. The revision says *how often its
meaning* changed. It starts at 1, and the author raises it when a
statement, a value, a rule or an example changes, not for a typo or a
new link. It is a judgement, like a version number of software, and that
is the point. A reader can trust that a higher revision means something
it should read again.

Two copies of a concept with the same id and the same revision must have
the same text. If they do not, the reader warns. That one rule keeps the
shared pages of the two manuals honest.

## A language and its translations

The root names the language of the bundle once. A page names its own
only when it differs. A translation is simply a concept with the same id
in another language, in the same bundle or in a parallel bundle. The
revision tells whether a translation is up to date. A German page at
revision 2 beside an English one at revision 3 is outdated, and a reader
can say so.

## Maps beside the folders

The folders of a bundle and their `index.md` files are one way to read
it. Often you want another, such as a reading path for beginners, the
pages of one audience or a quick guide. A [map](glossary.md#map) is an
ordinary concept of the type `OKF-Map` whose text is a nested list of
links. Any reader shows it as a page with working links. The OKF Viewer
offers it as a navigation of its own, beside the folders. A map is no
part of the profile and works in every bundle. Draft 0.1 marked it with
a key `role`, and draft 0.2 leaves that to the type. With the profile a
map has an id and a revision like every other concept, so it can be
translated, commented on and changed with care.

## Relations with a name

A link in the text says only that two pages are connected. A relation
says how. The vocabulary is short on purpose.

- **contains** and its inverse **part-of**. The machine contains a pump,
  the procedure contains a step.
- **supersedes** and **superseded-by**. This concept takes the place of
  that one. It works together with `superseded_by` of OKF.
- **variant-of** and **has-variant**. The same thing for another model,
  edition or case, like the twenty pages of the Fina S2.
- **requires** and **required-by**. Read or do that first.
- **see-also**. Worth reading beside it.

The author writes a relation once, on the concept it belongs to best,
and the reader works out the other direction. A target is a path in the
bundle or a concept id, which can reach into another bundle.

# The profile in the OKF Viewer

The specification is written as an OKF bundle of its own, draft 0.2, and
the two espresso machines exist as example bundles that use it. The
viewer learns the profile in steps, and the first ones are built. It
reads and checks the profile, shows the concept of a page in the panel
*About the page*, and has an address for every concept id. The rest of
this section is what the profile is meant to do and is still being
built.

**The concept in the panel.** Beside the details of a page, the panel
shows its concept id, its revision and its language. Below them stand the relations in both directions, with their
names, such as contains, part of, variant of and has the variant.

**An address that survives moves.** A concept with an id has an address
built from it. It leads to the page with the highest revision, in the
language of the reader where one fits. A link to it in a mail or a
ticket keeps working after a reorganisation of the bundle. Where several
pages carry the id, the address lists them all.

**A page that keeps its comments.** This is the next step. Comments,
ratings and favorites are to hang on the bundle and the id, so that they
stay when the page moves. A concept without an id stays named by its
path, as before.

**Copies that know about each other.** On "Daily cleaning" of the Fina
S2 the viewer is to say how many comments the same concept has in the
Fina S1, such as "2 comments in Fina S1". The comments stay in the
bundle they were written in. The other copy only points to them. A
comment is to note the revision it was written on, so the viewer can
say "written on revision 2, the page is now at revision 4".

**Translations a click away.** A page is to offer its other languages,
and say when a translation lags behind.

**Maps as navigation.** The maps of a bundle are to stand beside its
table of contents, each as a way through the bundle of its own.

**Relations in the graph.** The graph is to draw relations as edges of
their kind, so the Fina S2 shows at a glance which of its pages are
variants and which are shared.

**Findings, never refusals.** As for OKF itself, the viewer never
rejects a bundle because of the profile. An id that is no URN, two
pages with the same id and a relation to a page that does not exist
each become a [finding](glossary.md#finding). The page then falls back
to being known by its path.

# What an agent gets out of it

The more I worked with AI agents on the viewer, the clearer it became
that they are the readers who profit most.

**Something to remember.** An agent that worked with a page yesterday
can keep its id and its revision. Tomorrow it asks for the id, not for a
path that may have changed, and compares one number to know whether it
must read the page again. That is a cache key, a bookmark and a change
signal in two fields.

**The right page for the right machine.** Asked how to descale a Fina
S2, an agent that sees `variant-of` knows that there are two procedures
and which one belongs to which model, in place of mixing them up because
they share a title.

**Nothing outdated quoted.** A concept that is superseded says which one
replaces it. An agent can follow that relation and cite the current
page, the same way the trust tier already lets it weigh a reviewed page
higher than a draft.

**An order of steps.** `requires` says what must be known or done
first. An agent that guides someone through setting up a machine can
build the order from the relations, in place of guessing it from the
text.

**Answers in the reader's language.** With translations tied together
by their id, an agent can read the English page and point a German
reader to the German one, and say when that one is behind.

The OKF Viewer already gives agents a door, the MCP endpoint, through
which they search, read pages with their trust tier and comment. The
profile is meant to come through the same door, with lookups by id and
the relations of a page among the things an agent reads.

# Does it get too complex?

That was the question I asked myself most, and the profile is shaped by
the answer.

**Everything is optional.** A concept without an id is fine and causes
no finding. A bundle can give ids only to the pages that matter, and add
the rest later. Revision, language and relations are optional as
well.

**The start is two lines.** Declare the profile at the root, give each
new page an id when you make it. That is enough to keep comments in
place across moves. Most authors will never need more.

**It is valid OKF, always.** There is no moment at which a bundle is
"half converted". Every step is an ordinary OKF bundle.

**The vocabulary is closed.** Four keys and five relations. No
ontology to learn, no schema to design. What is not needed to tell
identity, change and language apart is left out.

**The work lies with the reader.** A program works out inverse
relations, outdated translations and copies in other bundles. The
author writes one direction and one number.

# What is open

The profile is a draft. Several of its rules are my best guess and are
waiting for confirmation, such as the exact list of finding codes. Some
questions are still open. Should a concept name its original
language? May a link in the text point to a concept id? Which further
relations are needed? In the viewer,
comments on the concept id, maps as navigation and relations in the
graph are still to come.

# Try it

The specification is the bundle *OKF Structured Concept Profile* in the
same repository as the viewer, written in OKF and using the profile
itself. The bundles *Fina S1 (SCP)* and *Fina S2 (SCP)* show it on a
real manual, with shared pages and variants. If you keep knowledge in
OKF, or want to, I would like to hear whether a lasting name for a page
would help you, and what you would build on it.
