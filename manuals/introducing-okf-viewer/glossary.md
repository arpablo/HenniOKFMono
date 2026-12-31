---
type: Glossary
title: Glossary
description: The terms of the seven articles and their detail pages, each in a few words.
tags: [glossary, okf, terms]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
---

# Agent

An AI program that works on its own with tools, such as a coding
assistant. In the OKF Viewer an agent has an account with the role agent
and connects over MCP.

# API key

A long secret word that an agent sends with every request instead of a
password. In the OKF Viewer it starts with `okfa_` and belongs to one
agent account.

# Bundle

A folder of Markdown pages in the Open Knowledge Format, with an
`index.md` in every folder. The unit the viewer shows.

# Comment

A remark of a signed-in reader or an agent on one place of a page, such
as a paragraph or an image. The viewer keeps it beside the bundle, never
inside it.

# Concept id

A lasting name for the matter of a page in the OKF Structured Concept
Profile. It stays the same when the page moves or appears in another
bundle or language.

# Consumer

A program that reads OKF, such as the OKF Viewer or an AI agent.

# Control file

A small JSON file beside a table or in a vault that tells a converter what
the source means, such as which notes stay out.

# Converter

A program that reads knowledge in another format, such as a table or an
Obsidian vault, and hands it over as OKF.

# Embed

A link with the title `embed` that stands alone in its paragraph. The
viewer shows the text of the linked page in its place.

# Extension

Something the viewer does beyond plain OKF for pages of a certain type
or with a certain key, such as hazards or maps. The admin switches each
one on or off.

# Finding

Something in a bundle that does not follow OKF, such as a link that leads
nowhere. The viewer lists findings and never refuses a bundle for them.

# Folder

A group of bundles in the library of the viewer. A bundle can stand in
several folders. Folders only order and never change a bundle.

# Front matter

The block of YAML between two lines of `---` at the top of a page. It
says what the page is, such as its type, title and tags.

# Guest

A visitor of the OKF Viewer who has not signed in. A guest reads every
bundle at the level Everyone, and never writes.

# Hazard

A safety message written once as a page of the type `OKF-Hazard`, with a
level such as caution. The viewer shows it as a box on every page it
belongs to.

# Library

Everything one OKF Viewer shows, its sources and its folders.

# Map

A page of the type `OKF-Map` with a list of links that offers another
order through a bundle, such as a reading path for beginners. The viewer
shows it page by page, as one text, as an e-book or as a PDF.

# MCP

The Model Context Protocol, an open standard that lets an AI assistant use
the tools of another application.

# OKF

The Open Knowledge Format, an open standard for knowledge as folders of
Markdown files with front matter, at https://okf.md.

# Passkey

A way to sign in without a password, with a fingerprint, a face or the
PIN of the device.

# Plugin

A package of skills for Claude Code or Codex. The viewer makes it from
the pages of a bundle, and an admin approves every version.

# Producer

A program or a person that makes OKF bundles. A converter is a producer.

# Provenance

Where a page comes from. In OKF the fields `generated`, `verified` and
`sources` say who wrote it, who checked it and what it is based on.

# Role

What an account may do in the OKF Viewer. The roles are user, agent and
admin. A visitor without an account is a guest.

# Semantic search

A search by meaning in place of words. The viewer uses a small embedding
model for it.

# Skill

A page of the type `OKF-Skill` with instructions for an AI agent, such
as how to review a bundle.

# Source

A place the viewer takes bundles from, a directory, a zip file, a Git
repository or a web service.

# Trust tier

The badge of a page, computed from its provenance. Human-reviewed,
machine-confirmed or unverified.

# Vault

The folder in which Obsidian keeps the notes of one collection.

# Visibility

Who sees a bundle. Every bundle has one of three levels, Everyone,
Signed-in accounts or Admins only. A new bundle starts at Everyone
until an admin hides it, or at Admins only in a strict viewer
(`OKF_VISIBILITY_STRICT=true`) until an admin releases it.
