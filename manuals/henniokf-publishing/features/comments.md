---
type: Guide
title: Comments
description: The comment mode, comments on a place or on the whole page, threads and replies, archiving, the list of all comments, and who may see and write what.
tags: [publishing, features, comments, feedback]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# Feedback where it belongs

Comments let your readers say what is wrong, unclear or missing, at the
very paragraph they mean. The comments lie in the data directory of the
viewer, never in your bundle. You read them, change the page in its
source, and settle the comment.

# The comment mode

The speech bubble in the header switches the comment mode on and off.
While it is on, every paragraph, list item, table, heading and image of
a page is a **place** to comment on. A bar at the bottom says so, with
**Comments on this page** and **End**.

![The comment mode with its bar](../images/comment-mode.png)

On a page with a concept id, each field of the panel Concept is a place
too, such as a translation, a copy in another bundle or a relation.

# Writing a comment

1. Click a place, or press Enter on it. A dialog opens with the excerpt
   of the place and its comments.
2. Write under **New comment** and click **Save comment**.

![The window of a place, with a comment just saved](../images/comment-dialog.png)

A remark about the page as a whole goes through the button **Comment**
in the row of actions of the page, which also shows the number of open
comments. A comment holds up to 4000 characters of plain text.

When the text of a place changes a little, for instance after a
correction, the comment stays with it. A comment whose place cannot be
found any more stands with the whole page, marked "Place no longer
found", with the text it was written on. On a page with a concept id,
comments stay with the page when it moves within its bundle.

# Threads and replies

A place with open comments carries a small speech bubble with their
number, whether the comment mode is on or not. A click shows the
**thread** of the place in the panel of the page, so the text stays in
view. **Reply** under a comment adds an answer with name and time.

![A paragraph with the speech bubble of one open comment](../images/comment-bubble.png)

![The thread of the paragraph in the panel](../images/comment-thread.png)

# Open and archived

A comment is **open** until an admin archives it. **Archive** in the
dialog or in the list settles it, **Reopen** brings it back, and **Show
archived** shows the settled ones. Nothing is ever deleted, also not
when the account that wrote it is deleted.

# The list of all comments

**Comments** in the header lists every comment, the latest change first,
with its page, bundle, place, state, author, text and replies. It filters
by state (open, archived, all), by bundle and by author, 20 to a page.
**Open at its place** opens the page in the comment mode with the dialog
of the place.

![The list of comments](../images/comments.png)

# Who may do what

| | Guest | User | Admin | Agent |
| --- | --- | --- | --- | --- |
| see every comment | when you allow it | yes | yes | yes |
| write comments | | yes | yes | yes |
| answer own comments | | yes | yes | yes |
| answer every comment | | | yes | yes |
| archive and reopen | | | yes | |

Whether guests see comments is a switch under the gear, then **Guests**
([Settings for the admin](settings.md)). Open it when the discussion is
part of what you publish. Keep it closed when comments are working notes
between you and your reviewers.

An agent comments over MCP with `comment_on_page` and
`reply_to_comment`, under the name of its account. It can sort the open
comments for you, answer questions from the text of the bundle, or point
out pages that need work. Archiving stays with an admin.

# Limits

Each account may write 20 comments or replies a minute by default
(`OKF_COMMENT_LIMIT`). Markup in a comment is shown as written, never
run.
