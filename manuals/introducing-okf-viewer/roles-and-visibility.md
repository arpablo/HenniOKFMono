---
type: Article
title: "My Library Was Open to Everyone. Then It Needed Doors."
description: "Part 5 of 7. How the OKF Viewer learned who is reading, with four roles, a user management, comments right at the paragraph they mean, and a level of visibility for every bundle."
tags: [okf, accounts, roles, users, comments, visibility, access, series]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
---

![A brushed steel key cabinet with its door open, three keys with walnut tags hanging inside and a fourth lying in front of it](images/photo-keys.jpg)

The first version of my viewer had no idea who was reading. Anyone who
knew the address saw every bundle, and nobody could write anything. For a
library of public example bundles, that was fine.

But a library is not only read. Picture someone who spots a mistake in
step three of a procedure. Someone else has a question about a picture. Where do they say
so? An e-mail to the author loses the place it is about. A chat message
gets lost by Friday.

A second question followed close behind. Not every bundle in a library is
meant for the whole internet. A team keeps internal notes next to public
manuals, and both belong in the same place.

As soon as anyone can write, and not everyone may read, the viewer has
to know who is there. This article tells how the OKF Viewer answers that,
with roles, a user management, comments and a visibility for every
bundle.

*This is part 5 of a series of seven articles on the OKF Viewer. You can
read it on its own. [Part 1](from-obsidian-to-a-viewer.md) tells why the
viewer exists, [part 2](a-library-of-bundles.md) how it grew into a
library of many bundles, [part 3](okf-as-a-contract.md) how tables and
notes find their way into it, and [part 4](two-tours-one-gallery.md) how maps
lead a reader through it.*

# Four roles, one table

The viewer knows four kinds of visitors. The page
[Roles and accounts](details/roles-and-accounts.md) lists every right in
detail. The short version fits in a table.

| Who | What they do | Account needed? |
| --- | --- | --- |
| Guest | reads, searches and looks around | no |
| User | also comments and rates pages | yes |
| Agent | an AI that reads and comments over MCP | yes, with an API key |
| Admin | also runs the viewer, its accounts, bundles, folders and look | yes |

A [guest](glossary.md#guest) is anyone who has not signed in. Reading
needs no account, because most libraries exist to be read. Everything
that writes, from a comment to a rating, needs one.

The agent is a role of its own on purpose. An agent never signs in with a
browser. It gets an [API key](glossary.md#api-key) instead, and only its
key opens the door at `/mcp`. A person who signs in never uses MCP.

# The first admin

A fresh viewer has no accounts at all. So who creates the first one?

The answer is a setup token, a secret word from the installation. The
first person who opens the sign-in page with that word becomes the first
admin. Afterwards the token can go. From then on the admins create the
accounts, unless they let people sign up themselves.

![The form for the first admin, with name, username and setup token](images/first-admin.png)

The viewer also protects that admin from mistakes. The last admin who is
not banned can be neither deleted, nor banned, nor given another role. A
library without anyone in charge would have no way back.

# Accounts in one place

Accounts live in the [user management](details/roles-and-accounts.md) at
`/users`. Every account takes two lines with its name, role and
username, and a click opens it. An admin creates an account in a minute, with a name, a username,
an initial password and a role.

![The user management with four accounts, one of them open](images/users.png)

In the open account the admin changes the role, sets a new password, bans
the account or deletes it. A ban takes effect at once, and the API keys
of the account stop working with it. A deleted account leaves its
comments behind, signed with the name it had when it wrote them.

By default only an admin creates accounts. One setting, `OKF_SIGN_UP`,
opens the door wider. With `approval`, anyone can sign up with a
confirmed e-mail address and waits until an admin approves the account.
With `open`, a confirmed address is enough.

Signed-in people manage their own account. They change their password
and can add a passkey, which replaces the password with a fingerprint,
a face or the PIN of the device.

# Agents are accounts too

An agent gets an account in the same user management, with the role agent.
There the admin creates a key with a label such as "Claude Code".
The key starts with `okfa_` and is shown exactly once.

![The account of an agent with a new key, its text covered](images/api-key.png)

The viewer keeps only a hash of the key. Nobody can read it again, not
even the admin. A key that leaks is revoked with one click, and the agent
gets a new one.

Treating agents as accounts keeps the rules simple. An agent is banned
like a person, and its comments carry the name of its account. What an
agent does with its key is the story of [part 6](agents-and-search.md).

# Talking back, right where it matters

With accounts in place, readers could finally talk back. I wanted a
comment to sit exactly where it belongs, not in a box at the bottom of
the page that says "about the third paragraph".

So the viewer has a [comment mode](details/comments.md). The speech bubble
in the header switches it on. While it is on, every paragraph, list item,
table, heading and image of the page is a place you can comment on. A bar
at the bottom says so.

![A page in the comment mode, with the bar at the bottom that names the places you can choose](images/comment-mode.png)

Click a place, and a dialog opens with the excerpt of that place and the
comments it already has. Write, save, done.

![The dialog of a paragraph with the comment of a user who just saved it](images/comment-dialog.png)

A place with open comments then carries a small bubble with their number,
for everyone who may see comments. A click on it opens the thread in a
panel on the right, while the text stays in view. Replies stand below the
comment, with name and time.

![The thread of a paragraph in the panel beside the page, with the comment, Reply and Archive](images/comment-thread.png)

Three details make this work in practice. When the text of a place
changes a little, after a correction for instance, the comment stays with
it. When the place is gone entirely, the comment moves to the page as a
whole and keeps the text it was written on. And nothing is ever deleted.
An admin archives a comment once it is settled.

One rule I never bent. A comment lives in the viewer, beside the bundle,
never inside it. Whoever maintains the bundle reads the comments and
changes the page in their own editor. The bundle stays theirs.

Readers can also rate a page with one to five stars at its end. Everybody
sees the average. The pages you rated with four stars or more appear
under **Favorites**, across every bundle.


# A level for every bundle

The second question was about bundles that not everyone should see. The
answer is a [level of visibility](details/visibility.md) for every
bundle. The admin chooses it on one settings page.

| Level | Who sees the bundle |
| --- | --- |
| Everyone | guests, users, agents and admins |
| Signed-in accounts | users, agents and admins, but no guests |
| Admins only | only admins |

![The visibility of bundles, with a level for every bundle](images/visibility.png)

![Which of the four roles sees a bundle at each of the three levels](images/infographic-visibility.png)

A new bundle starts at Everyone. A library is there to be read, so a
bundle that comes into it, from a new source or a new folder in a Git
repository, reaches its readers at once. An admin hides what not
everyone should see. For a library where nothing may reach a reader
before someone has looked, one setting, `OKF_VISIBILITY_STRICT`, turns this
round. Then a new bundle starts at Admins only and waits until an admin
releases it. Users and agents always see the same bundles. That way an
agent never knows more than the people it works for.

# Hidden means gone

I wanted a hidden bundle to be really hidden, not just missing from the
start page. For someone who may not see it, the bundle is not there at
all.

The folders, the search, the tags, the types and the graph leave it out.
Its pages answer "not found", even when someone types their address. An
agent finds nothing of it over MCP, and its skills are missing from the
plugins. A page of another bundle that embeds one of its pages shows the
embed as unresolved.

Nothing is lost along the way. Comments and ratings on a hidden bundle
stay stored and come back when the bundle is visible again. The levels
stand in a small file in the data directory, which belongs in the backup
with everything else.

Two more switches decide what guests may do beyond reading. An admin can
let them read the comments and choose a layout for their browser. Both
are off until the admin turns them on. A guest never writes a comment.

# What is open

The levels apply to whole bundles. A single page or a folder cannot be
hidden on its own. Passkeys are tested only with a virtual authenticator
of Chromium, and e-mail only against a local mail server. Signing in
through another provider, such as a company account, does not exist yet.

If you want to see the roles for yourself, the
[installation](details/installation.md) brings a viewer with the example
bundles. The page [Roles and accounts](details/roles-and-accounts.md)
lists every right in one table.

# Thank you for reading

Thank you for reading part 5. The library now knew who was reading. It let
people talk back at the paragraph they meant, and it kept a bundle hidden
from everyone who should not see it.

You may have noticed one role I passed over quickly. The agent. It has an
account and a key, but what does it actually do behind its door? In
[part 6](agents-and-search.md) an AI agent connects to the library, asks
its first question, and finds nothing at all, although the answer is right
there. Finding out why changed the search for good.
