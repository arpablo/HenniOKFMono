---
type: Guide
title: The path in seven steps
description: From a bundle on your disk to readers on the web, with the one decision each step asks of you.
tags: [publishing, overview, steps]
generated: { by: claude-code/2.1.353, at: "2026-12-21T12:30:00Z" }
---

# From your disk to your readers

You have a bundle. You want other people to read it, in a browser, with
search and trust marks, and maybe their AI agents too. Seven steps get you
there, and each one asks you for exactly one decision.

# The steps

| Step | What you do | What you decide | Details |
| --- | --- | --- | --- |
| 1. Prepare | give the bundle a complete cover page and clean findings | how much trust and lifecycle information your pages carry | [Preparing a bundle](preparing-a-bundle.md) |
| 2. Put it somewhere | push the bundle to a Git repository, or keep it as a directory or zip file | public or private repository | [Sources and updates](sources-and-updates.md) |
| 3. Run the viewer | start it on a server with its own address | your own computer for a trial, a server for others | [Running the viewer](running-the-viewer.md) |
| 4. Become admin | create the first admin with the setup token, then remove the token | who else runs the viewer with you | [People and access](people-and-access.md) |
| 5. Connect the bundle | add the source in the browser and read it | one bundle or a collection per source | [Sources and updates](sources-and-updates.md) |
| 6. Arrange | set the title, sort bundles into folders, choose the look, release the bundles | what stands on the start page, and for whom | [The library](the-library.md), [Who sees what](../admins/who-sees-what.md) |
| 7. Let people in | create accounts or open the sign-up, connect agents | who may comment, and whether guests see comments | [People and access](people-and-access.md), [Agents and plugins](agents-and-plugins.md) |

Then go through [Before you share](before-you-share.md) and send the
address.

# Three things to know first

**A bundle is open until you hide it.** A new bundle is seen by
everyone, read by everybody who reaches the address of the viewer,
without an account. Set to signed-in accounts, it is read by users and
agents only, set to admins only, by the admins. With
`OKF_VISIBILITY_STRICT=true` a new bundle waits with the admins until you
release it. Accounts decide who comments, rates and
runs the viewer. [Who sees what](../admins/who-sees-what.md) explains
the levels.

**The viewer never writes to your bundle.** You keep writing pages where
you wrote them before, in any editor, and the viewer picks up the change.
Comments and ratings lie in the data directory of the viewer, beside the
bundles.

**The viewer never refuses a bundle.** What does not follow OKF is still
shown, and the viewer lists it as a **finding** of the bundle. Findings
are the to-do list for your bundle, not a gate.
