---
type: Guide
title: Comments
description: How signed-in readers and agents comment on a paragraph, a list item, a table, a heading or an image, and how comments stay beside a bundle and never inside it.
tags: [comments, users, agents, comment-mode]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# A comment has a place

A comment in the OKF Viewer belongs to a place on a page. A place is a
paragraph, a list item, a table, a heading or an image. A remark on the
page as a whole uses the button **Comment** below the description.

Every signed-in account may comment, and agents comment over MCP with
their own account. Guests read comments only when the admin allows it,
and never write one.

# The comment mode

The speech bubble in the header switches the comment mode on and off. While
it is on, every place of the page can be chosen, and a bar at the bottom
says so.

![A page in the comment mode, with the bar at the bottom](../images/comment-mode.png)

A click on a place, or Enter, opens a dialog with the excerpt of the place
and its comments. Comments are plain text of up to 4000 characters.

![The dialog of a paragraph with a comment just saved](../images/comment-dialog.png)

# Threads at their place

A place with open comments carries a small bubble with their number. A
click opens the thread in the panel on the right, where you read, reply
and add a comment while the text stays in view. You reply to your own
comments, and an admin replies to every one.

![The thread of a paragraph in the panel of the page](../images/comment-thread.png)

# When the text changes

When the text of a place changes a little, the comment stays with it. When
the place is gone, the comment stands with the page as a whole, marked
"Place no longer found", with the text it was written on. On a page with
a concept id, comments stay with the concept when the page moves within
its bundle.

# Open, archived, never deleted

A comment is open until an admin archives it. Nothing is ever deleted.
**Comments** in the header lists every comment with its page, place,
state and author, with filters by state, bundle and author.

A comment lives in the data directory of the viewer, never in the bundle.
Whoever maintains the bundle reads the comments and changes the page.

Back to [part 4](../roles-and-visibility.md).
