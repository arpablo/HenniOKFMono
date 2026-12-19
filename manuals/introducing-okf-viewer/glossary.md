---
type: Glossary
title: Glossary
description: The terms of the articles and their detail pages, each in a few words.
tags: [glossary, okf, terms]
generated: { by: claude-code/2.1.353, at: "2026-12-19T13:00:00Z" }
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
bundle that is visible to everyone, and never writes.

# Library

Everything one OKF Viewer shows, its sources and its folders.

# MCP

The Model Context Protocol, an open standard that lets an AI assistant use
the tools of another application.

# OKF

The Open Knowledge Format, an open standard for knowledge as folders of
Markdown files with front matter, at https://okf.md.

# Passkey

A way to sign in without a password, with a fingerprint, a face or the
PIN of the device.

# Provenance

Where a page comes from. In OKF the fields `generated`, `verified` and
`sources` say who wrote it, who checked it and what it is based on.

# Role

What an account may do in the OKF Viewer. The roles are user, agent and
admin. A visitor without an account is a guest.

# Semantic search

A search by meaning in place of words. The viewer uses a small embedding
model for it.

# Source

A place the viewer takes bundles from, a directory, a zip file or a Git
repository.

# Trust tier

The badge of a page, computed from its provenance. Human-reviewed,
machine-confirmed or unverified.

# Visibility

Who sees a bundle. Every bundle has one of three levels, Everyone,
Signed-in accounts or Admins only.
