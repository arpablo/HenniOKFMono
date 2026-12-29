---
type: Article
title: "A Warning I Wrote Once Now Shows Up Wherever It Matters"
description: "Part 6 of 6. How the OKF Viewer goes beyond plain OKF with safety messages, reading paths, embedded texts and pages with a lasting name, and the three ideas I am thinking about next."
tags: [okf, hazards, maps, embeds, concepts, translations, extensions, outlook, series]
generated: { by: claude-code/2.1.358, at: "2026-12-29T11:50:00Z" }
---

![A brushed steel card drawer with a walnut handle, pulled open, one blank card standing above the others, a steel fountain pen with a walnut grip beside it](images/photo-drawer.jpg)

A manual for an espresso machine tells you to wear gloves before you
descale it. That warning belongs on the descaling page. It may also belong
on the care schedule and on two or three more pages. In the German
edition it belongs on all of them again.

So the author copies it. And one day someone improves the warning on one
page and forgets the other five.

This last part of the series is about the things my bundles needed beyond
plain OKF. A warning written once. A reading path for beginners. A text
that lives in one place and shows up in many. A page that keeps its name
when it moves or appears in another language. And at the end, the ideas I
am thinking about next.

*This is part 6 of a series of six articles on the OKF Viewer. You can
read it on its own. The earlier parts tell why the viewer
[exists](from-obsidian-to-a-viewer.md), how it became a
[library](a-library-of-bundles.md), how it takes in knowledge
[written elsewhere](okf-as-a-contract.md), how it learned
[who is reading](roles-and-visibility.md), and how
[AI agents](agents-and-search.md) got their own door.*

# Plain OKF, plus a few switches

OKF is deliberately small. It describes folders, pages and their front
matter, and it leaves a lot to the tools. That is a strength. It also
means a manual with safety messages has no standard way to write one.

So the viewer reads a few [extensions](glossary.md#extension). Each one
gives a meaning to a page type or a key that plain OKF leaves open. The
admin switches each extension on or off.

![The settings page Viewer Configuration, with the switches for guests and one each for maps, skills and plugins, hazards, embeds, the concept profile, ratings, related pages, the pictures inside SVG files, the reader for maps, maps as e-books, the layout of a bundle and the page-turning effects, and the height of icons](images/extensions.png)

I held on to one rule here as everywhere else. A bundle never depends on
the viewer. Switch an extension off, and its pages read as ordinary pages.
Open the bundle in any other tool, and it is still plain OKF.

# A warning, written once

A [hazard](details/hazards.md) is a page of the type `OKF-Hazard` with a
level. The level decides the signal word and the colour. Danger, warning,
caution or notice, in the language of the reader.

A page that names a hazard shows it as a box above its text, the gravest
first. If the text takes the hazard in at one step, the box stands there
instead. The author writes the warning once, on its own page, and links it
from every page it belongs to.

![The page Descaling with the hazards Irritation from descaler and Damage from the wrong descaler as boxes above the steps](images/hazards-on-page.png)

The page of the hazard turns the relation around. Under **Applies to** it
lists every page it belongs to, also in another bundle. And each bundle
with hazards gets a list of all of them, the gravest first.

![The hazards of an espresso machine manual, each with its signal word and the pages it applies to](images/hazards-of-bundle.png)

Improve the warning on its page, and every page that shows it improves
with it. Nothing can drift apart, because there is only one copy.

![One hazard page and the pages that show it, beside the other extensions](images/infographic-write-once.png)

# A reading path for the first cup

The table of contents follows the folders of a bundle. That works well for
looking things up. It is not always the best order for learning.

A [map](details/maps.md) offers another order. It is a page of the type
`OKF-Map` with a list of links. The espresso manual has one called "Your
first espresso". It leads a beginner from unpacking the machine to the
first cup, and it shows up as a card on the start page of the bundle.

![The start page of an espresso machine manual with the card of the map Your first espresso](images/bundle-maps.png)

Open the map, and the table of contents, the breadcrumb and the buttons
**Previous** and **Next** follow it. The pages stay where they are. Only
the path through them changes.

![A page read along the map, with the contents of the map on the left](images/map-reading.png)

Sometimes you want the whole path in one go. **Read as one text** opens the
map as a single page, with every step folding open in its place.

And sometimes the machine stands in a kitchen without a computer. **Download
as e-book** turns the map into an EPUB file with its pictures and safety
messages. You read it in Apple Books, on most e-readers or on a Kindle,
without the viewer and without a network.

![The reader of the map Your first espresso, with the button Download as e-book at the top](images/map-ebook.png)

The book is a copy and does not follow later changes. So its first page
names the day it was made and links back to the current map.

# Write once, show everywhere

Safety messages are not the only text that gets copied. A note on the
right water, a table of amounts, a standard paragraph.

An [embed](details/embeds.md) lets a page take in the text of another page
of the same bundle. In the file it is an ordinary Markdown link with the
title `embed`, alone in its paragraph. Any other tool shows a link. The
viewer shows the text, in a frame that names where it comes from.

A switch below the title shows the embeds as the author wrote them, if
you want to see the links. Comments on an embedded text belong to the page
it comes from, so a discussion never splits between copies.

# A name that survives a move

The last extension solves a problem of two very similar manuals. The espresso machines Fina S1 and Fina S2 share most of
their pages. Each manual exists in English and in German. That makes four
bundles with many pages that are really the same thing.

The [OKF Structured Concept Profile](details/concepts.md) gives such a page
a concept id, a lasting name for its matter. The id stays the same when
the page moves to another folder or appears in another bundle. A revision
number rises when the meaning changes. A language says which translation
it is.

![The panel Page details with the concept id, the revision and the language of the page Descaling](images/concept-panel.png)

The viewer reads all of that into the panel **Page details**. **Also in**
lists the same concept in other bundles. **Translations** lists it in other
languages.
And when another bundle holds a newer revision of the same concept, the
page says so above its text, with a link to the newer one.

The profile is a draft, and its specification is itself a bundle in the
library. It needs no database and no server. It is a few keys in the front
matter that any tool can read.

# What is open

The extensions are my own. They are not part of OKF, and another tool
will show their pages as ordinary pages. Embeds only reach pages of the
same bundle, at most three levels deep. The concept profile is a draft
and may still change.

The bundle "Extension types of the OKF Viewer" in the example library
describes every type, if you want to write such pages yourself.

# What I am thinking about next

This is where the series reaches the present. Here are three ideas I am
thinking about right now. None of them is built. They are ideas, and I
would love to hear what you make of them.

![Three ideas for the OKF Viewer, a desktop app, an LLM wiki and an agent that drafts revisions from comments](images/infographic-ideas.png)

**A desktop version.** Everything so far needs a server. I am thinking
about the viewer as a desktop application built with Electron. You would
open a folder or a zip file on your own computer and read your bundles,
without installing anything on a server.

**An LLM wiki.** A kind of wiki that a language model builds and keeps,
fed with the bundles of the library. The bundles already carry what such
a wiki needs, from the type of every page to who checked it and when.

**An agent that writes the next revision.** This one ties the whole series
together. People and agents already leave comments right at the paragraph
they mean. Agents already read those comments over MCP. And the concept
profile already counts revisions. So I am thinking about an agent that
reads the comments on a page and drafts a new revision of the bundle and
its concepts from them.

Much about these ideas is open. Where does a draft from an agent go, and
who looks at it before it becomes the new page? How does a desktop app
stay in step with a library on a server? I do not have the answers yet.

# Thank you for reading

Thank you for coming along on the whole journey. Six parts ago, all I
had was a folder of Markdown files in Obsidian and a question I could not
answer at a glance. Can I trust this page? Since then the viewer has
become a library with folders, doors, comments, a door for agents and
warnings that are written once.

If you build something with OKF yourself, I would love to hear about it.
If the viewer gets something wrong with your bundles, that is just as
welcome. And if one of the three ideas above made you think "I need
that", tell me which one. It may well decide what I build next.
