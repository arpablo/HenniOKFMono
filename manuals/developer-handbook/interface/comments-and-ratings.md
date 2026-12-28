---
type: Reference
title: Comments and ratings
description: "The components for comments and stars. The comment mode of a reading page with its places, bubbles and dialog, the list of all comments, the stars of a page and the favorites."
tags: [components, comments, ratings, reference]
generated: { by: claude-code/2.1.353, at: "2026-12-28T09:00:00Z" }
---

# The comment mode

**`CommentMode`** (`comment-mode.tsx`, client) holds the comments of a
reading page. A place with open comments carries a speech bubble with
their number. A click shows the thread of the place in the panel of the
page, or in a dialog where the page has no panel.

While the mode is on, every paragraph, list item, table, heading and image
in the body is a place. A click or Enter opens the dialog of the place,
with its comments and a field for a new one. Links and the image viewer do
not react in the mode.

| Prop | What it is |
| --- | --- |
| `bundle` | the slug of the bundle |
| `route` | the route of the page that is read |
| `locale` | the language |
| `t` | `Pick<OkfLabels, "comments">` |

The component needs three things of the page around it.

- The body is the element with `data-comment-body` around the rendered
  Markdown. The renderer gives every place its element ID and stays
  unchanged.
- The panel "Concept" is a second area, `data-comment-concept`. There only
  the elements with `data-comment-place` are places.
- The route `/api/comments` (`COMMENTS_API`) answers what the reader may
  read and write.

A comment whose element ID is gone, because the text of its place changed,
is found again by its excerpt. The functions for that stand in
`comment-place.ts`, such as `likeness` and `relocate`. Comments on the page
as a whole, and those whose place is not found, stand behind the button
"Comments on this page" in the bar of the mode.

With `panelLabel`, `PageCommentButton` opens the thread inside Page details.
Back returns to the previous view.

**`PageCommentButton`** stands in the head of a reading page. It opens the
comments on the page as a whole and shows the number of the open ones. It
takes `concept`, `className` and `t`. Whether the mode is on and how many
comments there are is shared through `comment-mode-state.ts`, with
`useCommentMode`, `setCommentMode` and `usePageComments`.

# The list of all comments

**`CommentList`** (`comment-list.tsx`, client) lists every comment an
account may see, the latest change first. Each entry shows the page with
its bundle, the place, the state, the author, the text and the replies,
and the way to the place. Whoever may archive finds the buttons here.

| Prop | What it is |
| --- | --- |
| `comments` | the entries, `CommentEntry[]` |
| `filter` | the filter by state as links the application builds |
| `choice` | the current choice |
| `total` | the number of comments after the filters |
| `canArchive` | whether the reader may archive |
| `locale`, `t` | language and labels |

# Stars and favorites

`ratings.tsx` (client) holds the stars. They are set through a server
action that answers with the new state. Only types come from
`@okfmono/okf-comments`, whose storage stays on the server.

| Component | What it shows | Main props |
| --- | --- | --- |
| `RatingLine` | the line at the end of a page. Everyone sees the average, whoever may rate sets the own stars, and a guest gets the way to sign in. | `initial`, `action`, `signInHref`, `locale` |
| `StarRow` | a number of stars, only to look at, read out as "4 stars" | `stars`, `small` |
| `Star` | one star, filled or empty | `filled` |
| `FavoriteList` | the own favorites with a slider that keeps `min` in the address | `favorites`, `min`, `locale` |

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## CommentMode, with the mode on

![CommentMode, with the mode on in the style variant OKF](../images/components/comment-mode.png)

![CommentMode, with the mode on in the style variant Playground](../images/components/comment-mode-playground.png)

## CommentMode, the thread of a place

![CommentMode, the thread of a place in the style variant OKF](../images/components/comment-dialog.png)

![CommentMode, the thread of a place in the style variant Playground](../images/components/comment-dialog-playground.png)

## `PageCommentButton`

![PageCommentButton in the style variant OKF](../images/components/page-comment-button.png)

![PageCommentButton in the style variant Playground](../images/components/page-comment-button-playground.png)

## `CommentList`

![CommentList in the style variant OKF](../images/components/comment-list.png)

![CommentList in the style variant Playground](../images/components/comment-list-playground.png)

## `RatingLine`

![RatingLine in the style variant OKF](../images/components/rating-line.png)

![RatingLine in the style variant Playground](../images/components/rating-line-playground.png)

## `FavoriteList`

![FavoriteList in the style variant OKF](../images/components/favorite-list.png)

![FavoriteList in the style variant Playground](../images/components/favorite-list-playground.png)

`StarRow` and `Star` stand in the rating line and the favorites.
