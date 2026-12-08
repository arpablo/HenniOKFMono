---
type: Package
title: "@okfmono/okf-comments"
description: The comments and the star ratings of signed-in accounts on a page of a bundle, by bundle and route, in the database of the accounts; comments on a place of the page with replies and the states open and archived, ratings from one to five stars with an average open to everyone.
tags: [package, comments, ratings, accounts, sqlite]
generated: { by: claude-code/2.1.337, at: "2026-12-08T21:45:00Z" }
---

# What it is for

`@okfmono/okf-comments` keeps what users write about a page and how many
stars they give it. A comment belongs to a page by the slug of its bundle
and its route (empty for the start page of a bundle), never to a file,
and to a place of the page: a paragraph,
list item, table, heading or image by the element ID the renderer of
[@okfmono/okf-react](okf-react.md) gives it, or the page as a whole. The
bundle itself is not changed. It imports
[@okfmono/okf-accounts](okf-accounts.md) and writes into its database.

# Module `model`

What also runs in the browser: the shape of a comment and the checks of
the inputs.

| Export | What |
| --- | --- |
| `STATES`, `CommentState`, `isState()` | `open` and `archived` |
| `UNDONE` | the states that count at a mark and show by default: `open` |
| `KINDS`, `CommentKind`, `isKind()` | `paragraph` (a list item too), `image`, `table`, `heading`, `page` |
| `COMMENT_LIMITS` | text 4000, name 80, excerpt 300, element 200, bundle 121 and route 1024 characters |
| `ELEMENT` | the pattern of an element ID: letters, digits, `_` and `-`, or empty for the page |
| `Comment`, `HistoryEntry` | number, bundle, route, the title of the page when written, element, kind, excerpt, text, account and its name when written, state, `created`, `changed`, and the replies |
| `CommentList` | what the route of the list answers: `canWrite`, `canArchive`, `seesAll`, `comments` |
| `CommentRejected`, `CommentReason` | a refusal with its HTTP status and the reason `notFound`, `pageGone`, `forbidden`, `already`, `schema`, `empty` or `tooLarge` |
| `checkInput()`, `checkChange()`, `cleanText()` | a new comment and a change, checked strictly: no other field, text cleaned and within its limits; a place without an element is the page |

# Module `comments`

The storage; it exports `model` again.

| Export | What |
| --- | --- |
| `mayComment()`, `seesAll()`, `moderates()`, `maySee()` | whether an account writes comments (`comment`), sees and answers every one (`review`), archives and reopens them (`moderate`), and may see a given one |
| `listComments()` | the comments an account may see, the latest change first, by page, state, bundles and author (`CommentFilter`) |
| `pageOfComments()` | one page of them, `limit` and `offset`, with the number that match (`CommentPage`): the database filters, counts and pages, and reads the replies of that page only |
| `commentChoices()` | the bundles and the authors, each with the name of his latest change, of every comment an account may see (`CommentChoices`) |
| `getComment()` | one comment by its number, whoever may see it |
| `createComment()` | writes a comment; a function of the application gives the title of the page from the index, null when there is none |
| `changeComment()` | a reply, or archiving and reopening |

Every function is asynchronous and takes the `SignedIn` of
`identify()` as the acting account.

# Behaviour

- **Who.** The permission `comment` (users and admins) writes comments
  and replies. A user sees only his own comments; a comment of another
  does not exist for him (404). The permission `moderate` (the admin)
  sees every comment, replies to every one, and archives and reopens.
  A reader without an account and an agent have none.
- **Nothing is removed.** A comment is archived; the replies stand in its
  history with the name of their author and the time.
- **Text.** A comment is plain text: line ends are made `\n`, control
  characters other than line end and tab go, the ends are trimmed. The
  components show it as text; nothing in it becomes a link or markup.
- **Moved places.** A comment keeps the element ID and the excerpt of
  its place. When the page changes and the ID is no longer found, the
  comment mode shows it with the comments on the page as a whole.
- **Removed accounts.** The author is kept as the id of the account and
  his name at writing, without a foreign key, because the tables of the
  accounts belong to the library. A comment stays when its author is
  removed.
- **The tables** `page_comment` and `page_comment_reply` are made on
  first use. A table `comment` of the earlier, simpler comments becomes
  open comments on the page as a whole and is then dropped.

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

`packages/okf-comments/test/comments.test.ts`: the strict check of the
inputs; a comment on a place with the title of its page; a user sees his
own, the admin every one, agents and guests none; the author and the
admin reply, another user gets 404; only the admin archives and reopens,
twice the same state is refused; a comment stays when its author is
removed; the earlier table `comment` is taken over.

`packages/okf-comments/test/ratings.test.ts`: users and admins rate,
replace and remove their stars; the average counts every account; agents
and guests do not rate but see the summary; stars outside 1 to 5 are
refused; `ownRatings()` sorts the best and newest first; `min` from an
address falls back to 4.
