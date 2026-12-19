---
type: Article
title: "My Library Was Open to Everyone. Then It Needed Doors."
description: "How the OKF Viewer learned who is reading, with four roles, a user management for the admin and a level of visibility for every bundle."
tags: [okf, accounts, roles, users, visibility, access]
generated: { by: claude-code/2.1.353, at: "2026-12-19T13:00:00Z" }
---

![A brushed steel key cabinet with its door open, three keys with walnut tags hanging inside and a fourth lying in front of it](images/photo-keys.jpg)

The first version of my viewer had no idea who was reading. Anyone who
knew the address saw every bundle, and nobody could write anything. For a
library of public example bundles, that was fine.

Then the [second article](agents-and-search.md) gave AI agents their own
door, with tools to comment on pages. People wanted to comment too. And
as soon as anyone can write, the viewer has to know who wrote what.

A second question followed close behind. Not every bundle in a library is
meant for the whole internet. A team keeps internal notes next to public
manuals, and both belong in the same place.

This article tells how the OKF Viewer answers both questions, with roles,
a user management and a visibility for every bundle.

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
`/users`. Every account stands as a card with its name, username and
role. An admin creates an account in a minute, with a name, a username,
an initial password and a role.

![The user management with three accounts as cards](images/users.png)

On the same card the admin changes the role, sets a new password, bans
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

An agent gets a card in the same user management, with the role agent.
On that card the admin creates a key with a label such as "Claude Code".
The key starts with `okfa_` and is shown exactly once.

![The card of an agent with a new key, its text covered](images/api-key.png)

The viewer keeps only a hash of the key. Nobody can read it again, not
even the admin. A key that leaks is revoked with one click, and the agent
gets a new one.

Treating agents as accounts keeps the rules simple. An agent is banned
like a person, and its comments carry the name of its account.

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

A new bundle starts at Everyone, so a library stays open until someone
decides otherwise. Users and agents always see the same bundles. That
way an agent never knows more than the people it works for.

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

This is the last of three articles. If you followed all of them, you went
with me from a folder of Markdown files in Obsidian to a library with
accounts, agents and hidden bundles. Thank you for your time.

If you build something with OKF yourself, I would love to hear about it.
And if the viewer gets something wrong with your bundles, that is just as
welcome.
