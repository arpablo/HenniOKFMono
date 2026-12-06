---
type: Package
title: "@okfmono/okf-comments"
description: The comments of signed-in accounts on a page of a bundle, by bundle and route, in the database of the accounts; plain text, edited by the author, removed by the author or an admin.
tags: [package, comments, accounts, sqlite]
generated: { by: claude-code/2.1.337, at: "2026-12-06T16:00:00Z" }
---

# What it is for

`@okfmono/okf-comments` keeps what users write about a page. A comment
belongs to a page by the slug of its bundle and its route, never to a
file; the bundle itself is not changed. It imports
[@okfmono/okf-accounts](okf-accounts.md) and writes into its database.

# Module `comments`

| Export | What |
| --- | --- |
| `Comment` | id, bundle, route, the id of the author and the name of the author (null when the account was removed), body, `createdAt`, `editedAt` |
| `COMMENT_MAX` | 4000 characters at most |
| `CommentError` | the codes `empty`, `too-long`, `not-found`, `not-allowed` |
| `mayComment()`, `mayChange()` | whether a signed-in account may read and write comments, and change or remove one |
| `commentsOn()` | the comments of a page, oldest first; empty for a reader without the permission |
| `commentById()`, `addComment()`, `editComment()`, `removeComment()` | one comment, write, change, remove |
| `commentCounts()` | the number of comments per route of a bundle |

Every function is asynchronous and takes the `SignedIn` of
`identify()` as the acting account.

# Behaviour

- **Who.** The permission `comment` (users and admins) reads and
  writes comments; a reader without an account sees none, an agent has
  none. Only the author changes a comment; the author or an account with
  `moderate` (an admin) removes it.
- **Text.** A comment is plain text: line ends are made `\n`, control
  characters other than line end and tab go, the ends are trimmed. The
  components show it as text; nothing in it becomes a link or markup.
- **Removed accounts.** The author is kept as the id of the account,
  without a foreign key, because the tables of the accounts belong to the
  library. A comment stays when its author is removed; it then names no
  author.
- **The table** `comment` is made on first use, with an index by bundle
  and route.

# Tests

`packages/okf-comments/test/comments.test.ts`: users and admins write and
read, oldest first, as plain text; agents and readers without an account
neither read nor write; the author changes, the author or an admin
removes; an empty or too long text is refused; a comment stays when its
author is removed, without a name.
