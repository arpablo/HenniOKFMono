---
type: Article
title: "Who checked this page? Knowledge that people and AI agents can trust"
description: "Why I wanted a viewer for the Open Knowledge Format, what the OKF Viewer does for readers, admins and AI agents, and what three days of building it with an AI coding agent taught me."
tags: [okf, ai, knowledge, agents, trust]
generated: { by: claude-code/2.1.345, at: "2026-12-11T10:30:00Z" }
---

![A stack of white pages in a steel tray, a walnut stamp beside a single sheet](images/photo-cover.jpg)

Somewhere in your company there is a page that explains how a thing
works. There is probably a second page that explains it differently. And
since this year there is an AI assistant that has read both and answers
with full confidence. Which page did it believe? Who checked that page
last, and when?

I kept running into that question. **The OKF Viewer** is my answer to it. It
is a web application that reads knowledge written in the
[Open Knowledge Format](glossary.md#okf) and shows it as a website that
is pleasant to read. Every page says who made it and who checked it.
People read it in the browser and leave comments where something is
wrong. AI agents read the same pages over a protocol made for them, and
see the same signs of trust.

This article explains why I built it, what it does, and what I learned
about building software with AI along the way. Every feature has a
detail page of its own if you want to go deeper.

It is the first part of a series. The [second part](extensions.md)
explains how the viewer is split into a core for plain OKF and four
extensions an admin switches on and off. The
[third part](structured-concept-profile.md) explains the profile that
gives every page a lasting name.

# Knowledge deserves a standard

We have standards for documents, for images, for tables of data. For
the things an organisation actually knows, its definitions, procedures
and decisions, we mostly have wikis. They drift apart, they lock you in,
and after a while nobody trusts them.

The [Open Knowledge Format](https://okf.md), OKF for short, takes a
plain approach. Knowledge lives in folders of Markdown files. Every
file starts with a small header, the [front matter](glossary.md#front-matter),
that says what the page is: a procedure, a definition, a policy. Every
folder has an `index.md` that lists its pages. A folder like that is a
[bundle](glossary.md#bundle).

That is all. No database, no vendor, no server you depend on. A person
reads the files in any editor. A machine reads the headers and knows what
it holds. You keep the files in Git and get a history for free. When a
better tool comes along, your knowledge moves with you, because it was
never inside the tool in the first place.

What I like most about OKF is that it does not stop at the text.

# Who checked what

A page in OKF can say where it comes from and who stands behind it. The
field `generated` names who or what wrote the current content, and when.
The field `verified` lists who checked it afterwards, and when. A
person is written as `human:` followed by a name; a team, a process or a
program has its own form. Further fields say whether a page is a draft or
deprecated, which page replaces it, and from which date it should be
reviewed again.

From these fields a reader can work out the
[trust tier](glossary.md#trust-tier) of a page:

- **Human-reviewed:** a person checked the page after its last change.
- **Machine-confirmed:** something checked it after its last change, a
  team or an automated process, but no single person.
- **Unverified:** nobody checked it since it last changed.

Note the words "after its last change". A review from last year does not
count for a page that was rewritten yesterday. That rule is simple, and
it is exactly the question I asked at the start.

These signs are advice, not access control. An unverified page is not
wrong, and a page due for review is not outdated. But a reader, and an
AI agent, can now tell the difference between a page someone stands
behind and a page nobody has looked at.

# One library for people and agents

![A small walnut card cabinet with one drawer open, a brain of brushed steel on top](images/photo-card-cabinet.jpg)

In 2026 a growing share of the reading is done by machines. An agent
that helps your support team, writes code against your API or answers a
question about a machine reads documentation all day long. Mostly it
reads it badly: copied into a prompt, scraped from a website, with no
idea which page is current.

I wanted one library that both can use. People read it as a website.
Agents read it through the [Model Context Protocol](glossary.md#mcp),
with the same pages, the same search and the same trust tiers, worded
the same way. When an agent finds a mistake, it leaves a comment, just
like a person does, and its name stands next to it.

# How far does AI get from idea to software?

The other question that would not leave me alone was this one: it is
2026, so how far do you get from an idea to working software with an AI
coding agent? Not a demo. Software with accounts, permissions, tests and
a server it runs on.

So I tried. I described what I wanted, an AI coding agent wrote the code,
and I decided what came next. The repository of the OKF Viewer started on 6
December 2026. Three days later it holds nine packages and one web
application, more than 60 commits, more than 350 unit tests and about 60
browser tests with accessibility checks. It runs on a small server
behind a reverse proxy, with a daily backup.

What it does is the rest of this article.

# What the OKF Viewer does

## Reading a page

![An espresso machine of brushed steel with a walnut handle on its portafilter](images/photo-espresso-machine.jpg)

The example I use most is the manual of an espresso machine, the Fina
S1. It is an invented product, but a real bundle of about forty pages:
safety, setting up, operation, cleaning and faults.

The start page has two ways in: a large search field over every bundle,
and the folders and bundles as small cards. Open a bundle,
and every page has the same frame. On the left stands the table of
contents of the bundle, with only the section of the current page open.
In the middle stands the page: the type, the title, the description, the
trust badge, then the text, and at the end the way to the previous and
the next page.

![A page of the Fina S1 manual: the contents on the left, the title "Descaling" with the type Procedure and the badge Unverified, and the text](images/reading-page.png)

The button **About the page** opens a panel on the right. Its view
**Details** shows the tags, the date of the last change, the sources,
the provenance, the pages that link here and all the front matter. Its
view **Graph** shows the page with its neighbours, one or two steps
away. On a wide screen you can pin the panel as a column beside the
text. On a phone, a small bar names the bundle and opens the contents
from the left and the panel from the right.

The interface speaks English and German. The texts of a bundle stay as
the bundle wrote them.

More: [Reading a page](details/reading.md).

## Search that knows where to look

The magnifier in the header opens a search field that suggests page
titles while you type. The search looks in titles, descriptions, tags
and text, finds words by their beginning and finds a quoted phrase as a
whole.

Below the field stands **Search in**. On a page of a bundle, that bundle
is chosen at first. You can tick any number of folders and bundles, and
each bundle in the list shows how many hits it has before you choose
it. Filters for type, status, trust and review narrow the hits further.
The switch **Current only** leaves out deprecated pages and shows their
replacement instead.

![The search page with the word "margin", "Search in" set to all bundles, eleven results, the button Filter, and the first hits with their badge Human-reviewed](images/search-results.png)

More: [Searching](details/search.md).

## The shape of the knowledge

A list of pages does not tell you what a collection is about. The
[tag cloud](glossary.md#tag-cloud) does: every keyword of the pages,
larger the more pages carry it, for all bundles, for one bundle or for
a folder. A second cloud does the same for the types of the pages.

The graph view draws every page of a bundle as a dot and every link as a
line, coloured by type. A manual shows its shape at a glance: the
chapters as hubs, the procedures around them, and the page nothing links
to.

![The graph of the Fina S1 manual with 41 pages and 78 links, coloured by type](images/graph.png)

More: [Tags, types and the graph](details/tags-and-graph.md).

## Trust and provenance on every page

This is the feature the title of this article asks about. An OKF page
can say in its front matter who made it and who checked it: `generated`
names the person, team or tool that wrote the current content and when,
`verified` lists every check with who and when. The OKF Viewer reads both
and turns them into one of three [trust tiers](glossary.md#trust-tier):

- **Human-reviewed**: a person checked the page after its last change.
- **Machine-confirmed**: a team or an automated process checked it, but
  no person.
- **Unverified**: nobody checked it since it last changed.

The rule behind it is simple and strict: only a check that is not older
than the last change counts. Change a page after it was reviewed, and it
falls back to Unverified until someone looks at it again. The old check
stays in the history, marked as made before the last change.

The tier stands as a badge directly below the title, where nobody can
miss it. Here the metric Gross Margin of an example retailer: written by
an AI agent, checked by a person a day later.

![The metric Gross Margin with its tags and the green badge Human-reviewed below the title](images/trust-reviewed.png)

A click on the badge opens the [provenance](glossary.md#provenance) in
the panel beside the text: who generated the page and when, when it is
due for review, and every verification, each marked as current or as
older than the last change. Above it the panel lists the sources the page
is based on, each with its own badge, and below it the pages that link
here and the page this one replaces.

![The panel About the page beside the metric: the sources with their badges, the provenance with the agent that generated it, the review date and the verification by a person, marked current](images/trust-provenance.png)

Two more marks belong to the lifecycle of a page. A deprecated page
carries a banner that says it is kept for links and history and leads to
its replacement, so an old link never ends in a dead end. A page past its
review date says it is due for review; that never means it is wrong,
only that someone should look again.

![A deprecated metric with its banner: kept for links and history, replaced by Gross Margin](images/deprecated-page.png)

The OKF Viewer never hides a page because of these marks, and it never
refuses a bundle. A reader decides what to do with a page marked
Unverified; the viewer only makes sure they can see it. Whatever in a
bundle does not follow OKF becomes a [finding](glossary.md#finding) on
the page about the viewer. An agent reading over MCP gets the same tier
with every page, so it can weigh a reviewed definition higher than a
draft.

More: [Trust and provenance](details/trust.md).

## Sources and folders

Knowledge rarely sits in one place. The OKF Viewer reads bundles from three
kinds of [sources](glossary.md#source): a directory on the server, a zip
file, or a Git repository on GitHub, Gitea or any other host. Each holds
one bundle or a collection of several. The token of a private repository
never enters the browser: the admin names a variable, and the server
holds the value. Every minute the OKF Viewer looks whether a source changed and
builds its index anew if so.

The admin sorts the bundles into [folders](glossary.md#folder), up to
three levels deep, each with a cover image if you like. A bundle can
stand in several folders, and a folder never changes a bundle.

More: [Sources and folders](details/sources-and-folders.md).

## Accounts, roles and passkeys

Reading needs no account. Everyone who is not signed in is a guest. An
account has one of three [roles](glossary.md#role): a **user** reads,
comments and rates; an **admin** runs the instance; an **agent** is a
language model that reads and comments over MCP with an
[API key](glossary.md#api-key). There is no registration. The admin
creates every account, and the very first admin is created with a setup
token that is removed afterwards. A user can sign in with a password or
with a [passkey](glossary.md#passkey).

More: [Accounts and roles](details/accounts.md).

## Comments at their place

A signed-in user switches on the [comment mode](glossary.md#comment-mode)
with the speech bubble in the header. Every paragraph, list item, table,
heading and image is then a place to comment on. A place with open
comments carries a small speech bubble with their number, and a click on
it shows the thread in the panel beside the text.

![The paragraph about the limescale crystal with a speech bubble showing one open comment beside it](images/comment-bubble.png)

A user sees and answers their own comments; the admin sees every one and
archives it once it is settled. Nothing is deleted, and nothing is
written into the bundle. Below every page stand five stars. A user rates
the page, and **Favorites** lists the pages they rated highly.

More: [Comments, ratings and favorites](details/comments.md).

## A look for everyone

The admin chooses one [style variant](glossary.md#style-variant) for
everyone: OKF, light and technical; Standard, plain with round corners;
or Elegant, with a black header and titles in a fine serif. An editor
makes a variant of your own, with its colours, fonts, corners, reading
width and the name in the header.

![The page Layout with the three variants OKF, Standard and Elegant, each with a small preview of a page](images/layout.png)

More: [Style variants](details/styles.md).

## A door for agents

An agent connects to the MCP endpoint of the OKF Viewer with its API key. It
lists the bundles, searches, reads a page with its trust tier and
follows links. It also reads the comments, answers them and writes new
ones on a page, always as its own account. It never changes a page and
cannot archive a comment.

![The card of an agent account with its API key "Claude Code", and a new key shown once, covered here](images/api-key.png)

For an agent that needs instructions, the OKF Viewer delivers them itself:
`/agents.md` explains how to connect and which tool to use when, and
`/llms.txt` is a short orientation for language models. Often it is
enough to give an agent that one link.

More: [MCP for agents](details/mcp.md).

## Installing it

The OKF Viewer comes as a Docker image. On your own computer, one
`docker run` command starts it. On a server, the repository brings
Compose files for a setup behind Traefik, with certificates from Let's
Encrypt and a daily backup of accounts, comments and settings.

If you are a developer, or just want to look at your own bundles, you do
not need Docker. Clone the repository, install the dependencies once and
start it with npm; it needs Node.js 22 and Git:

```bash
git clone https://github.com/<github-user>/<repository>.git okf-viewer
cd okf-viewer
npm ci
npm run viewer                        # the example bundles
npm run viewer -- ../my-bundle        # one bundle of your own
npm run viewer -- ../my-handbooks     # a folder with several bundles
```

The viewer then runs at `http://localhost:3382`, and the command prints
the token with which you become the first admin. One path is enough: a
folder with an `index.md` is one bundle, a folder of such folders is a
collection, and a zip file works too.

More: [Installing it](details/installation.md).

## Configuring it

For more than one path there is the start configuration, a small JSON
file: a title, the [sources](glossary.md#source) (directories, zip files
and Git repositories, public or with a token) and the
[folders](glossary.md#folder) with the bundles in them, written as a
list or as an outline of folders and subfolders. Start the viewer with
that file, `npm run viewer -- library.json` or `OKF_LIBRARY` in Docker,
and it becomes the library. From then on the admin changes sources and
folders in the browser.

Everything else is set with a few variables of the environment: the
address of the instance, the setup token, how often the sources are
read, and the look that applies before the admin chooses one.

More: [Configuring it](details/configuration.md).

# What I learned

**It gets far, and it gets there fast.** Accounts with passkeys, a
search index, a protocol server for agents, a container with backups, all
in three days.

**Write it down, then build it.** What worked was not clever prompting.
The repository holds a file with the rules of the work, a list of
decisions and a bundle that explains the code. In three days I made 47
numbered decisions, each with a date. The agent read them before every
step, so a decision made on the first day still held on the third.

**Tried and tested beats new.** The first version of the accounts was a
design of its own. Within two hours I had it replaced by a
user management that already runs in practice, on an established
library for sign-in. New code is new risk, even when an AI writes it.

**Stay with the standard.** On the first day I had extensions of the
format removed again. The OKF Viewer reads OKF as the standard defines it and
adds nothing of its own. A bundle that works in the OKF Viewer works in any
other OKF tool, and the other way round. Its extensions sit on top of
that core, and the [second part](extensions.md) shows how
each of them falls back to plain OKF.

**Never change the source.** The OKF Viewer reads and never writes a bundle.
Comments and ratings live beside the bundles, in the application. This
rule made many questions disappear before they came up: there is no
conflict with Git, no lost edit and no second copy of the truth.

**You stay the editor.** The agent proposed, built and tested. I decided
what mattered and what came next. The boring things stayed
non-negotiable: secrets never in a log or an address, accessibility,
tests.

# What is open

A good deal. The OKF Viewer is tested with small bundles, and in the browser
only with Chromium. Fetching from GitHub or Gitea over the network and
with a token is not covered by the tests yet. Passkeys are built but not
tested in a real browser, and there is no reset of a forgotten password.
The MCP server is tested with the clients of the protocol's own software
kit, not with a real coding agent. The search does not reduce words to
their stem. A dark variant of the look is missing.

One bigger question goes beyond the viewer. In a plain bundle a comment
hangs on the bundle and the route of a page, so a page that moves within
its bundle loses its comments. The
[third part](structured-concept-profile.md) of this series shows how the
OKF Structured Concept Profile tells the identity of a page apart from
its place.

# Try it

The OKF Viewer is open to read: the [glossary](glossary.md) explains every term
of this article, and the [details](details/index.md) go deeper, one page
per feature. If you work with documentation, with AI agents or with
both, I would like to hear what you would build on a standard for
knowledge.
