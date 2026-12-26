---
type: Article
title: "My AI Agent Asked Whole Questions. My Search Expected Keywords."
description: "Part 5 of 6. How the OKF Viewer opened its library to AI agents over the Model Context Protocol, why that pushed its search from keywords toward meaning, and how a bundle can teach an agent new skills."
tags: [okf, mcp, agents, search, embeddings, rag, plugins, skills, series]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

![A steel tray with a stack of index cards, one card lifted, a magnifying glass with a walnut handle beside it](images/photo-tray.jpg)

The pitch of the Open Knowledge Format is knowledge for people and
machines. By now my viewer served people well. They could read, search,
comment and see whether to trust a page. Machines still had to read the
raw files.

A raw file loses a lot on the way to an AI assistant. The bundle knows
which page is current, who checked it and what replaced it. Paste one page
into a chat, and all of that context stays behind.

So the next step was obvious. Give AI agents their own door into the same
library. This article tells how that door works, why agents showed me
that my search was built for the wrong kind of question, and how a bundle
can even teach an agent new skills.

*This is part 5 of a series of six articles on the OKF Viewer. You can
read it on its own. The earlier parts tell why the viewer
[exists](from-obsidian-to-a-viewer.md), how it became a
[library](a-library-of-bundles.md), how it takes in knowledge
[written elsewhere](okf-as-a-contract.md), and how it learned
[who is reading](roles-and-visibility.md).*

# A door made for agents

The door is the [Model Context Protocol](glossary.md#mcp), MCP for short.
It is an open standard that lets an AI assistant use tools that another
application offers. Claude Code, Codex and many other clients speak it.

The OKF Viewer serves MCP at the address `/mcp`. An agent that connects
there gets a set of tools for reading the library. It does not get files.
It gets answers that already carry the meaning of OKF.

Here is what that means in practice. When an agent reads a page with the
tool `read_page`, it gets the text and the facts around it. The type, the
status, the [trust tier](glossary.md#trust-tier), the review date, the
page that replaces it, its tags and its links. A deprecated definition
arrives marked as deprecated, together with the page that replaces it.

The core tools only read.

| Tool | What the agent gets |
| --- | --- |
| `list_bundles` | the bundles of the library, with title, version and size |
| `search` | a short ranked list of pages, never their whole text |
| `bundle_overview` | the map of one bundle, with its types, tags and folders |
| `read_page` | one page with its facts, or a single section of a long page |
| `read_image` | an image of a page, so that the agent sees the screenshot too |
| `recent_changes` | the pages that changed last |
| `list_findings` | what a bundle does not follow of OKF |

I kept the list short on purpose. Small models choose better among a few
strong tools than among many weak ones. A few more tools appear when the
admin switches on an extension, for example `bundle_hazards` for the
safety messages of a manual.

The [details on MCP](details/mcp.md) list them all, with the four tools for
comments.

# Every agent has an account

I did not want an anonymous door. An agent connects with an
[API key](glossary.md#api-key), and every key belongs to an account with
the role agent. The admin creates that account in the user management,
like an account for a person, as [part 4](roles-and-visibility.md) shows.

![The card of an agent account in the user management, with a new key whose text is covered](images/api-key.png)

That turned out to be a nice side effect. The agent shows up in the user
management like everybody else. It sees exactly the bundles a signed-in
user sees. When it answers a comment, its name stands next to its words.
When I revoke its key, the door closes at once.

The server also hands the agent a short skill on how to read well. Cite
every statement with its bundle and page. Report the trust tier in the
words of the standard. Never call a page true or approved. When the
bundles do not answer a question, say so and stop.

# Agents ask whole questions

Picture an agent connected to a library with the manual of an espresso
machine. You ask it something the manual can answer.

> How often do I need to descale the espresso machine?

Agents often pass a question like that to the tool `search` as it
stands, whole sentence and all.

My search had been built for people. People type two or three keywords.
The search found pages that contain every word you typed, and that works
well for "descaling interval". It works badly for a sentence. No page
contains "how", "often", "do", "I", "need", "to" and "descale" together.
So the search found nothing, and an agent may well conclude that the
library knows nothing about descaling.

The knowledge was there. The search just expected a different kind of
question.

# Step one, let the search be forgiving

The first fix was small. When too few pages contain every word, the
search now lets pages follow that contain any of the words. Filler words
like "how" or "the" are left out, in English and in German, so the
words that carry the meaning decide the ranking. A phrase in quotes is
still searched as a whole.

The tool also tells the agent which mode it used, all words or any word.
That way the agent knows how strict the hits are. Here is the start of a
real answer to the question above, shortened.

```json
{
  "mode": "any-word",
  "semantic": "off",
  "total": 38,
  "hits": [
    { "title": "About this manual", "type": "Description", "tier": "unverified" },
    { "title": "Descaling", "type": "Procedure", "tier": "unverified" },
    { "title": "Error messages", "type": "Description", "tier": "unverified" }
  ]
}
```

Every hit carries its trust tier and whether it is deprecated or a
draft. The agent knows what it is citing before it reads a line. Notice
the order, too. The page that actually answers the question comes
second. Words alone get you close, not all the way.

People benefit too. The search page of the viewer uses the same fallback
and says so in a line above the hits.

![The search page of the OKF Viewer with its hits and the filters](images/search-results.png)

# Step two, search by meaning

The forgiving search fixed the empty results. It did not fix a deeper
problem. Words are not meaning.

An agent might ask about "removing limescale" while the manual says
"descaling". It might ask in German about an English bundle. A keyword
search cannot bridge that, however forgiving it is.

This is where the idea behind RAG comes in. RAG stands for retrieval
augmented generation. A system first retrieves the passages that are
closest to a question, then a language model writes an answer from them.
The viewer does the first half. The agent, which is already a language
model, does the second.

For the retrieval I added a [semantic search](details/semantic-search.md).
A small embedding model turns every passage of every page into a list of
numbers that describes its meaning. Passages with a similar meaning get
similar numbers, also across languages. A question goes through the same
model, and the closest passages win.

I chose a model that runs on the server itself, a small multilingual
model called multilingual E5 Small. No text leaves the server, and no
external service is needed.

The search of the agent now asks both. The keyword search gives one
ranking, the meaning gives another, and a simple method called reciprocal
rank fusion merges the two. A page that ranks high in both lands on top.
The tool then reports the mode hybrid.

# Did it help?

We measured it with test questions, each asked within its own bundle,
and counted a hit when the right page was among the first five. Some
questions helped while building it. Others were kept back for the test.

![The way of a question through two rankings, and how many questions found the right page with each search](images/infographic-hybrid-search.png)

| Questions | Every word | Forgiving keywords | Keywords and meaning |
| --- | ---: | ---: | ---: |
| 19 questions used while building it | 3 found | 16 found | 18 found |
| 10 questions kept back for the test | 1 found | 7 found | 10 found |

The one question that still fails asks for a literal concept id, a
string of letters that has no meaning to find. For that, the keyword
search remains the right tool.

# Off until you want it

The semantic search is off by default. An admin switches it on with one
setting, `OKF_EMBEDDING_MODEL`. The viewer then fetches the model at the
first start, computes the vectors in the background and shows the state
on its settings page. Until the vectors are ready, the agent simply gets
the keyword search.

I made it optional because it costs memory and time on the server, and a
small library of well tagged pages does fine without it.

# Instructions that travel

Reading was only half of what an agent could get from a library. Some
bundles hold instructions for agents themselves. How to review a bundle
against OKF, for example, or how to check a text against a set of writing
rules.

In a bundle, such an instruction is a page of the type `OKF-Skill`. A
page of the type `OKF-Plugin` groups skills that belong together. The
viewer turns these pages into [plugins](details/plugins.md) for Claude
Code and Codex. Nobody has to build or upload anything.

There is one step a person has to take. The viewer prepares a candidate
from the current bundle, and an admin reviews its files and approves it.
Only then does it appear on the page **Plugins**, with the commands for
both clients and the address of the viewer already filled in.

![The page Plugins with the approved plugins of a review bundle and their skills](images/plugins.png)

A plugin starts at version 1.0.0. When a skill changes in the bundle, a
new candidate appears, and the next approval publishes 1.0.1. An admin can
block a version or withdraw a plugin entirely.

So a team writes its working rules once, as pages in a bundle. People
read them in the viewer, and agents install the same rules as a plugin.

# What is open

I have not measured the memory and the time it takes on a small server,
or how it behaves in a library much larger than 800 pages. The search page
for people came later. It now adds pages close in meaning too.

And the agent is only as good as the bundles behind it. If nobody wrote
down how often to descale, no search will find it.

Installing a plugin from a viewer by its address is not yet tested
against a public viewer.

If you want to try it with your own agent, the [installation](details/installation.md)
and the [details on MCP](details/mcp.md) are the place to start.

# Thank you for reading

Thank you for your time. Search by meaning sounds like magic until you see
how small the pieces are, and I hope this part made them a little less
mysterious.

There is one problem no search can fix. The espresso manuals repeat the same safety warning on page after page, and the German
translation repeats it again. Every copy is one more chance to drift
apart. In [part 6](beyond-plain-okf.md), the last of the series, a warning
is written once and shows up wherever it matters. And I share the ideas I
am thinking about next, including one where an agent reads your comments
and drafts the next version of a bundle.
