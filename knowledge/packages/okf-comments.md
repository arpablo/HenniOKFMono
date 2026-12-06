---
type: Package
title: "@okfmono/okf-comments"
description: The comments and the star ratings of signed-in accounts on a page of a bundle, by bundle and route, in the database of the accounts; comments as plain text, ratings from one to five stars with an average open to everyone.
tags: [package, comments, ratings, accounts, sqlite]
generated: { by: claude-code/2.1.337, at: "2026-12-07T22:00:00Z" }
---

# What it is for

`@okfmono/okf-comments` keeps what users write about a page and how many
stars they give it. A comment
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

# Module `ratings`

| Export | What |
| --- | --- |
| `STARS`, `Stars` | the numbers 1 to 5 |
| `FAVORITE_FROM` | 4, the stars from which a page counts as a favorite by default |
| `Rating` | bundle, route, the title of the page when it was rated, stars, `at` |
| `RatingSummary`, `PageRating` | count and average (null without a rating); the own stars with the summary |
| `RatingError` | the codes `stars` and `not-allowed` |
| `mayRate()` | whether a signed-in account may rate: the permission `rate` |
| `minFromAddress()` | the value of `min` in an address as stars, 4 when it is missing or wrong |
| `summaryOf()` | count and average of a list of stars, rounded to one decimal |
| `ratingSummary()` | the summary of a page, for everyone |
| `pageRating()` | the own stars (null for whoever does not rate) and the summary |
| `rate()` | sets the own stars of a page, or removes them with null; answers the new `PageRating` |
| `ownRatings()` | the own ratings, the best and newest first |

- **Who.** The permission `rate` (users and admins) sets stars; the
  average and the count are open to everyone, a guest included. An agent
  does not rate.
- **One rating per account and page.** Rating again replaces the stars
  and the time; null removes the rating.
- **The title** of the page is kept with the rating, at most 300
  characters, so that a list of favorites can name a page that has left
  the index.
- **The table** `rating` is made on first use, keyed by account, bundle
  and route, with an index by bundle and route.

# Tests

`packages/okf-comments/test/comments.test.ts`: users and admins write and
read, oldest first, as plain text; agents and readers without an account
neither read nor write; the author changes, the author or an admin
removes; an empty or too long text is refused; a comment stays when its
author is removed, without a name.

`packages/okf-comments/test/ratings.test.ts`: users and admins rate,
replace and remove their stars; the average counts every account; agents
and guests do not rate but see the summary; stars outside 1 to 5 are
refused; `ownRatings()` sorts the best and newest first; `min` from an
address falls back to 4.
