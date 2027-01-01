---
type: Guide
title: The MCP tools
description: Every tool of the MCP server, for reading, images, concepts with an id, hazards, embeds and comments, with the resource and the skills.
tags: [agents, mcp, tools, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
---

# What the server offers

The MCP server of the OKF Viewer keeps its list of tools short on
purpose. Small models choose better among a few strong tools, so each
tool does a whole step. Here is every one of them.

# How the search finds pages

The tool `search` takes whole questions, also in other words than the page
uses.

1. **Any word.** When too few pages contain every word, pages that contain
   some of the words follow. Small words such as "how" and "the" in
   English and German do not count. The result names the mode, all-words
   or any-word.
2. **Meaning.** With the [semantic search](../running/semantic-search.md)
   switched on, a small embedding model also finds passages close in
   meaning, across languages. Reciprocal rank fusion merges both rankings,
   and the result names the mode `hybrid`.

# Reading

| Tool | What it gives |
| --- | --- |
| `list_bundles` | the bundles: slug, title, description, OKF version, number of pages, conformance, licence, and the OKF Structured Concept Profile where a bundle declares it |
| `search` | a shortlist of pages with route, title, type, an excerpt and the trust tier, never the whole text. With `query` the full-text search over title, description, tags and text. Without `query` the pages under the filters, by title. Filters are `bundle`, `type`, `tags` (every one of them) and `current` (no deprecated pages). At most 50 hits. Its description names the bundles, the types and the most frequent tags the agent may see, so that a model takes the values of the filters from there |
| `bundle_overview` | the map of a bundle: title, description, OKF version, profile, the number of pages and concepts, the types and tags with their counts, and with their meaning and other names where a [definition](../running/vocabulary.md) gives them, the findings per severity and the conformance, the number of maps and hazards, and the folders and pages in reading order with their routes |
| `read_page` | the whole file of a page with its facts: kind, type, status, trust tier, due for review, replacement, tags, links in and out, `siblings` (the other pages of its folder), `related` (pages close in meaning, see below), `sections` (the headings of its body with id, words and depth), and for a concept with an id its `concept` (see below), `hazards`, the hazards that belong to the page, each with level, title, description and route, and `embeds`, the pages whose text the page takes in, and `images`, the images its text shows (see below). With `section`, the id or the words of a heading, `text` holds only that section. With `resolved: true` also `resolved`, the body with those texts set in |
| `read_image` | one image of a page to look at, by its `bundle` and `file` |
| `read_skill` | the skills of the server and the ways to take them, or with `skill` one of them |
| `recent_changes` | the pages changed last, by `generated.at` or the `timestamp` in its place, the latest first, of every bundle or one, with `since` and at most 50 pages |
| `list_findings` | what a bundle does not follow of OKF or of the profile: per finding the code, severity, rule, file, route, line and text, narrowed by `severity`, `code` or `route`. A finding of a [rule of the bundle](../writing/findings.md#rules-of-your-own) or of the [rules for all bundles](../running/rules.md) also has the address of the rule |
| `find_concept` | every page that carries a concept id, in every bundle, the highest revision first |
| `bundle_maps` | the maps of a bundle with their entries in order and nested |
| `bundle_hazards` | the hazards of a bundle, the gravest first, each with its level and the pages it applies to |

These eleven tools only read. A page is addressed by the slug of its bundle and
its **route**, as `search` and `bundle_overview` give it; the start page
of a bundle has the empty route.

Wherever a tool names a page, it gives its address for people as `url`,
a link that opens the page in a browser. An agent copies this link into
its answer. The `url` of a bundle leads to the page about it.

`read_page` lists the sections of a page under `sections`. Each has a
`url` of its own that opens the page at its heading. When an agent asks
for one section, the `url` of the answer leads there too.

# Related pages

With the [semantic search](../running/semantic-search.md) switched on, `read_page`
names under `related` up to three pages of the same bundle that are close
in meaning. They are the pages a reader sees below the text. Each has its
route, title, description and `url`. Pages the text links to are left out,
because the answer names them under `linksTo`.

The list is empty when no page is close enough, while the vectors are
computed, and without the semantic search. The field is missing while the
admin has the related pages [switched off](../running/extensions.md).

# Images

`read_page` lists under `images` the images of the bundle that the text of
the page shows. Each has its `file`, its alternative text as `alt`, the
section it stands in, its line, type, size and a `url` for people. With
`section` the list holds only the images of that section.

`read_image` then gives one of them, so that the agent sees the screenshot
or the diagram itself. The model behind the agent must be able to look at
images. PNG, JPEG, GIF and WebP come as an image. An SVG comes as its
source text.

An image over 3.75 MB or with a side over 8,000 pixels is not given, and
neither is an SVG over 200 KB. The answer then names the link for people.
An image from another website is not listed, because the viewer never
loads one.

# Concepts with an id

A bundle can follow the OKF Structured Concept Profile. Its pages then
carry a concept id, a URN such as `urn:uuid:...`, with a revision and a
language. For such a page `read_page` gives `concept` with these fields:

| Field | What it holds |
| --- | --- |
| `id`, `revision`, `lang` | the id, the revision and the language |
| `relations` | the relations to other pages by name, such as `variant-of`, `has-variant`, `contains` or `part-of`, each with bundle, route and title |
| `copies` | the same id in the same language in other bundles |
| `translations` | the same id in other languages |
| `newerRevision` | a page of a higher revision, or null |

A copy with the same id, language and revision says the same as the page.
A variant describes another product or case. `find_concept` finds every
page of an id, and `bundle_maps` gives the maps of a bundle, such as a
reading path.

# Hazards

A page of the type `OKF-Hazard` is a safety message with a level, `danger`,
`warning`, `caution` or `notice`. It belongs to a page that names it with
the relation `has-hazard` or links it in its text. `read_page` lists these
hazards under `hazards`, the gravest first. An agent that answers from
such a page names them. `bundle_hazards` gives every hazard of a bundle.

# Embeds

A page can take in the text of another page with a link of the title
`embed` that stands alone in its paragraph. `read_page` lists these pages
under `embeds`, each with route, title, the section if only one is meant,
the line of the link, and under `hazards` the hazards of that page. `text`
is always the file as written.

With `resolved: true` the answer also holds `resolved`, the body with the
embedded texts set in. Each text stands between the comments
`<!-- embed: <file> -->` and `<!-- /embed: <file> -->`. What stands
between them belongs to that file. An agent cites it with the route of
that page and writes a comment on it there.

# Comments

| Tool | What it does |
| --- | --- |
| `list_comments` | the comments on the pages, the latest change first, by `bundle`, `route` and `state` (`open` by default, `archived`, `all`), with `limit` (at most 50) and `offset`; each with page, place, state, author, text and replies |
| `get_comment` | one comment by its number |
| `reply_to_comment` | a reply to a comment |
| `comment_on_page` | a new comment on a page, with `section` on one section of it |

So an API key does not only read: with `comment_on_page` and
`reply_to_comment` the agent writes comments and replies, as its own
account, and its name stands at them. It never changes a page.
Archiving and reopening are left to an admin. No tool does them.

With `section` the comment stands at the heading of that section, where
people see its speech bubble. The agent names the section by the id or the
words of its heading, as `read_page` lists them under `sections`. Without
`section` the comment stands on the whole page. When the page has no such
section, nothing is written and the answer names the sections there are.
An agent cannot choose a single paragraph, table or image.

The `url` of a comment opens the page at the place of the comment.

# The resource and the skills

Each page is also a resource `okf://page/<bundle>/<route>` with the
Markdown file. The tools give this address as `uri`. Only an MCP client can
open it, so an answer for a person uses `url` instead. The server brings the skill **okf-reading**, which says how
to find, read and cite pages, report trust, and take part in the
comments.

The skills of the approved plugins are there as well, without installing a
plugin. The tool `read_skill` names every skill and the ways to take it.
With `skill` it gives the instructions, and with `file` one of the
references ([Skills over MCP](installing-plugins.md#skills-over-mcp)).
