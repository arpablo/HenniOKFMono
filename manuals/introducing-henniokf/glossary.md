---
type: Glossary
title: Glossary
description: The terms of the article and its detail pages, each in a few words.
tags: [glossary, okf, okf-viewer]
generated: { by: claude-code/2.1.345, at: "2026-12-17T16:00:00Z" }
---

# Admin

The role that runs an instance of the OKF Viewer: accounts and API keys,
sources, folders, the style variant for everyone, and the status. The
admin sees every comment and archives it once it is settled.

# Agent

A language model that works with the OKF Viewer on behalf of a person. As a
role, an account that reads the bundles over MCP with an API key, sees
and answers every comment there and writes comments on a whole page. It
never changes a page and cannot archive a comment.

# API key

The secret with which an agent signs in at the MCP endpoint. Only an
account with the role agent gets one. It begins with `okfa_`, is shown
once, and the OKF Viewer keeps only a hash of it. Revoking it, banning the
account or changing its role ends the access at once.

# Bundle

A folder of Markdown pages in the Open Knowledge Format, with an
`index.md` in every folder. A manual, a set of definitions or a
glossary can each be a bundle.

# Comment

A note of a user, an admin or an agent on one place of a page or on the
page as a whole. The OKF Viewer keeps comments beside the bundles, never in
them. A comment is open until the admin archives it; nothing is
deleted.

# Comment mode

The mode a signed-in user switches on with the speech bubble in the
header. Every paragraph, list item, table, heading and image of a page is
then a place to comment on.

# Concept

A page whose front matter has a `type`, such as Procedure or Definition.
The clouds of types count concepts. A Markdown file without a `type`
is still shown, with a finding.

# Concept id

The lasting name of a concept in the OKF Structured Concept Profile: a
URN, such as `urn:uuid:` with a random UUID, in the front matter under
`x-okf-scp`. It stays when the page moves or is renamed, and names the
same concept in every bundle.

# Data directory

The one directory in which the OKF Viewer keeps everything of its own: the
library, the accounts with comments and ratings, the style variants, the
cover images of folders, the search index and fetched sources. It is
what the backup saves.

# Embed

A link with the title `embed` that stands alone in its paragraph. The
OKF Viewer sets the text of the linked page in its place, a hazard as
its box. Any other reader shows the link.

# Extension

Something the OKF Viewer does beyond plain OKF for pages of a certain
type or with a certain key. There are five, maps, skills and plugins,
hazards, embeds and the OKF Structured Concept Profile. The admin switches each
on or off at the page Extensions.

# Favorites

The list of the pages a user or the admin rated, across every bundle,
from four stars up unless the slider says otherwise.

# Finding

A note on something in a bundle that is not as OKF wants it, such as a
missing `index.md`. A finding never hides a page or refuses a bundle.
The OKF Viewer lists the findings on the page about the viewer.

# Folder

A group of bundles that the admin creates, with subfolders up to three
levels deep and an optional cover image. A bundle can stand in several
folders or in none. Folders only order; they never change a bundle.

# Front matter

The small header at the top of a page, written in YAML between two lines
of `---`. It says what the page is, where it comes from and who checked
it.

# Guest

Everyone who is not signed in. A guest reads every bundle, searches and
looks at the tags, the types and the graph.

# Hazard

A safety message as a page of its own, of the type `OKF-Hazard`. Its
block `x-okf-hazard` names the level, danger, warning, caution or
notice. The viewer shows it as a box with its signal word, on its own
page and on every page it belongs to.

# Library

The sources and folders of an instance of the OKF Viewer, kept as
`library.json` in the data directory. It is seeded from a library file
on the first start; after that the admin changes it in the browser.

# Lifecycle

Whether a page is current: stable, draft or deprecated, with the page
that replaces a deprecated one, and whether its review date has passed.

# Local graph

The graph of one page with its neighbours, one or two steps away, in the
panel of the page.

# Map

A concept of the type `OKF-Map` whose text is a nested list of links. It
is a way through a bundle beside its folders, such as a reading path for
beginners. The OKF Viewer offers every map as a navigation. A map needs
no profile.

# MCP

The Model Context Protocol, an open protocol through which an AI agent
uses the tools of another program. The OKF Viewer serves it at `/mcp`, in the
revision 2026-07-28 and in the revisions of 2025.

# OKF

The Open Knowledge Format (https://okf.md): a standard that stores
knowledge as folders of Markdown files with front matter. The OKF Viewer reads
its version 0.3.

# OKF Structured Concept Profile

A small, optional profile on top of OKF, SCP for short. One extension key,
`x-okf-scp`, gives a concept an id, a revision, a language, a role as
a map and relations. A bundle that uses it stays plain OKF.

# Page panel

The panel **About the page** on the right of a page, with the views
Details and Graph. On a wide screen it can be pinned as a column.

# Passkey

A way to sign in without a password, with a fingerprint, a face or the
PIN of a device. A passkey is bound to the main address of the instance.

# Provenance

The history of a page as its front matter tells it: who or what
generated its current content and when, and who verified it afterwards.

# Rating

One to five stars that a user or the admin gives a page. Everybody sees
the average and the number of ratings.

# Relation

In the OKF Structured Concept Profile, a link in the front matter that
says how two concepts relate: contains, supersedes, variant-of, requires
or see-also. The author writes one direction, the reader derives the
other, such as part-of.

# Revision

In the OKF Structured Concept Profile, a whole number from 1 that the
author raises when the meaning of a concept changes, not for a typo or
a new link.

# Role

What an account may do. Every account has exactly one: user, admin or
agent. Without an account, everybody is a guest.

# Skill

A page of the type `OKF-Skill` with instructions for an AI agent. A page
of the type `OKF-Plugin` gathers skills. The viewer offers them as
plugins for Claude Code and Codex.

# Source

Where the OKF Viewer gets bundles: a directory on the server, a zip file or a
Git repository. Each holds one bundle or a collection of several.

# Style variant

The look of every page for everyone. The viewer ships the variant OKF,
and the editor makes a variant of your own.

# Tag cloud

Every keyword of the pages, larger the more pages carry it, with the
number beside it. It exists for every bundle, for one bundle and for a
folder.

# Trust tier

What the OKF Viewer computes from the provenance of a page: human-reviewed when
a person verified it after its last change, machine-confirmed when only
a team or a process did, and unverified when nobody did.

# User

The role of a person with an account who reads, comments on pages,
answers their own comments and rates pages.
