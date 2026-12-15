---
type: Package
title: "@okfmono/okf-comments"
description: The comments and the star ratings of signed-in accounts on a page of a bundle, on the lasting identity of the page, in the database of the accounts; comments on a place of the page with replies and the states open and archived, ratings from one to five stars with an average open to everyone.
tags: [package, comments, ratings, accounts, sqlite]
generated: { by: claude-code/2.1.345, at: "2026-12-15T11:00:00Z" }
---

# What it is for

`@okfmono/okf-comments` keeps what users write about a page and how many
stars they give it. A comment belongs to a page by its lasting identity
(module `places`), with the slug of the bundle and the route (empty for
the start page of a bundle) it was written at beside it, never to a file,
and to a place of the page: a paragraph,
list item, table, heading or image by the element ID the renderer of
[@okfmono/okf-react](okf-react.md) gives it, a field of the panel
"Concept" of a page under the OKF Structured Concept Profile, or the page
as a whole. The
bundle itself is not changed. It imports
[@okfmono/okf-accounts](okf-accounts.md) and writes into its database.

# Module `model`

What also runs in the browser: the shape of a comment and the checks of
the inputs.

| Export | What |
| --- | --- |
| `STATES`, `CommentState`, `isState()` | `open` and `archived` |
| `UNDONE` | the states that count at a mark and show by default: `open` |
| `KINDS`, `CommentKind`, `isKind()` | `paragraph` (a list item too), `image`, `table`, `heading`, `concept` (a field of the panel "Concept"), `page` |
| `COMMENT_LIMITS` | text 4000, name 80, excerpt 300, element 200, bundle 121 and route 1024 characters |
| `ELEMENT` | the pattern of an element ID: letters, digits, `_` and `-`, or empty for the page |
| `Comment`, `HistoryEntry` | number, bundle, route, the title of the page when written, element, kind, excerpt, text, account and its name when written, state, `created`, `changed`, and the replies |
| `CommentList` | what the route of the list answers: `canWrite`, `canAnswerAll`, `canArchive`, `account` (the id of the visitor, null for a guest) and `comments` |
| `CommentRejected`, `CommentReason` | a refusal with its HTTP status and the reason `notFound`, `pageGone`, `forbidden`, `already`, `schema`, `empty` or `tooLarge` |
| `checkInput()`, `checkChange()`, `cleanText()` | a new comment and a change, checked strictly: no other field, text cleaned and within its limits; a place without an element is the page |

# Module `places`

Comments and ratings hang on the lasting identity of a page, not on its
address: a bundle as `dir:<source id>/<name>`, a page as `route:<route>`,
a concept with an id of the OKF Structured Concept Profile as
`id:<key>#<language>`.
The address can change, the identity does not: when two bundles of the
same name exchange their places in the list of sources, their slugs
change, and each record stays with its bundle. The package does not know
the index; the application hands over a resolver.

| Export | What |
| --- | --- |
| `PlaceResolver` | `identify(bundle, route)`, `identifyBundle(bundle)`, `locate(identity)` and, optional, `exists(bundle, route)` and `hidden()`, the bundles the reader at hand may not see, whose records every list and lookup leaves out; `@okfmono/okf-next` builds it from `identity` of [@okfmono/okf-index](okf-index.md) (`identityPlaces`) |
| `configurePlaces()` | sets the resolver of the process, on `globalThis`; null forgets it |
| `PlaceIdentity`, `PlaceAddress` | `{ bundle, page }` as stored; `{ bundle, route }` as read |
| `identityOf()`, `identitiesOf()`, `bundleIdentitiesOf()` | the identity to store for a page; the identities its records may stand under (the lasting one and the address itself); the same for a bundle |
| `addressOf()` | the address of a record now, else the address it was written at |
| `addressIdentity()`, `isAddressIdentity()` | the identity that is the address itself (`slug:<slug>`), as records before a resolver have it |
| `visibleCondition()`, `visibleRef()` | the condition on `bundle_ref` that leaves out the records of hidden bundles, and the same for one record |
| `addPlaceColumns()`, `placeCondition()`, `adoptable()` | for the storage: the columns `bundle_ref` and `page_ref`, a condition on them, the records that can be given their lasting identity |

Without a resolver, and for records written before there was one, the
identity is the address itself. The module `adopt` gives them the
lasting one (`adoptPlaces()`, also `adoptCommentPlaces()` of `comments`
and `adoptRatingPlaces()` of `ratings`), where the index knows the slug
they were written at; the others stay as they are and are still found by
their address. The application calls it after each build of its index;
without accounts it does nothing. A record on the route of a page that
has an id by now is adopted to the id in the same way. A record on an id
the resolver no longer finds, because the bundle got a language or the id
changed or left, is adopted to the page at the address it was last seen
at, where the resolver says a page is there (`exists`). For that, the
address beside a record on an id follows its page at each call. A record
whose page is gone stays on its id. `adoptable()` asks the resolver once
for each place, however many records hang on it. The kind of page
identity is a matter of the resolver alone.

# Module `comments`

The storage; it exports `model` again.

| Export | What |
| --- | --- |
| `mayRead()` | whether a visitor sees the comments (`readComments`): every signed-in account, a guest when the admin allows it |
| `mayComment()`, `answersAll()`, `moderates()`, `mayAnswer()` | whether an account writes comments and answers its own (`comment`), answers every one (`review`), archives and reopens them (`moderate`), and may answer a given one |
| `listComments()` | the comments, the latest change first, by page, state, bundles and author (`CommentFilter`), and none for a visitor without `readComments` |
| `pageOfComments()` | one page of them, `limit` and `offset`, with the number that match (`CommentPage`): the database filters, counts and pages, and reads the replies of that page only |
| `commentChoices()` | the bundles and the authors, each with the name of his latest change, of every comment (`CommentChoices`) |
| `getComment()` | one comment by its number, whoever may see it |
| `commentsOnCopies()` | the open comments on the other copies of the concept of a page, the same id and language in other bundles, with their address now and their number (`CopyComments`). A comment stays with its bundle, and a copy only says how many there are |
| `createComment()` | writes a comment; a function of the application gives the title of the page from the index, null when there is none |
| `changeComment()` | a reply, or archiving and reopening |

Every function is asynchronous and takes the `SignedIn` of
`identify()` as the acting account, or null for a guest.

# Behaviour

- **Who.** The permission `readComments` sees every comment with its
  replies. Every signed-in account has it, a guest only when the admin
  allows it (`configureGuests()` of
  [@okfmono/okf-accounts](okf-accounts.md)). The permission `comment`
  (users, admins and agents) writes comments and replies to the own ones.
  A reply to the comment of another is refused with 403, unless the
  account has `review` (the admin and agents). The permission `moderate`
  (the admin) archives and reopens. A guest never writes.
- **Nothing is removed.** A comment is archived; the replies stand in its
  history with the name of their author and the time.
- **Text.** A comment is plain text: line ends are made `\n`, control
  characters other than line end and tab go, the ends are trimmed. The
  components show it as text; nothing in it becomes a link or markup.
- **Moved places.** A comment keeps the element ID and the excerpt of
  its place. When the text of the place changes, its ID changes too; the
  comment mode of [@okfmono/okf-react](okf-react.md) then finds the place
  again by the excerpt (`comment-place`). Where no place is like enough,
  or two are alike, it shows the comment with the comments on the page as
  a whole, with the excerpt it was written on.
- **Removed accounts.** The author is kept as the id of the account and
  his name at writing, without a foreign key, because the tables of the
  accounts belong to the library. A comment stays when its author is
  removed.
- **The tables** `page_comment` and `page_comment_reply` are made on
  first use; `page_comment` holds the identity in `bundle_ref` and
  `page_ref` and the address in `bundle` and `route`. A table without the
  identity gets the columns, each comment the identity of its address. A
  table `comment` of the earlier, simpler comments becomes open comments
  on the page as a whole and is then dropped.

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
- **The table** `rating` is made on first use, keyed by account and the
  identity of the page (`bundle_ref`, `page_ref`), with the address beside
  it. A table of the earlier form, keyed by account, bundle and route, is
  rebuilt, each rating with the identity of its address. Rating again
  replaces the rating under any identity of the page.

# Tests

`packages/okf-comments/test/comments.test.ts`: the strict check of the
inputs; a comment on a place with the title of its page; every account
sees every comment, a guest only when the admin allows it, and never
writes; the author, the admin and an agent reply, another user gets 403; only the admin archives and reopens,
twice the same state is refused; a comment stays when its author is
removed; the earlier table `comment` is taken over; a page of comments
from the database, its filters and choices.

`apps/bundle-viewer/test/places.test.ts`: comments and ratings stay
with their bundle when two bundles of the same name exchange their
slugs; records written on the address and an earlier table of ratings
are given their lasting identity where the index knows the bundle, and
a record of a bundle gone stays.

`packages/okf-comments/test/ratings.test.ts`: users and admins rate,
replace and remove their stars; the average counts every account; agents
and guests do not rate but see the summary; stars outside 1 to 5 are
refused; `ownRatings()` sorts the best and newest first; `min` from an
address falls back to 4.
