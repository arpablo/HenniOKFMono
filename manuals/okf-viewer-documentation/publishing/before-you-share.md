---
type: Guide
title: Before you share
description: A checklist for the bundle, the viewer and the people, before you send the address to anyone.
tags: [publishing, checklist]
generated: { by: claude-code/2.1.353, at: "2026-12-21T12:30:00Z" }
---

# One last look

You are about to send the address to people. Ten minutes with this list
save you an embarrassing first impression.

# The bundle

- [ ] The cover `index.md` has `okf_version`, `title`, `description`
      and `license`, and links one image for the card.
- [ ] Every folder has an `index.md` that lists its pages.
- [ ] Every page has `type`, `title`, `description`, `tags` and
      `generated`. Pages a person checked have `verified`.
- [ ] Old pages are `status: deprecated` with `superseded_by`, not
      deleted, so that shared links keep working.
- [ ] The folder name of the bundle is the slug you want in every
      address.
- [ ] The page **Findings** shows no errors, and you know why each
      remaining warning is there.
- [ ] Every bundle that not everyone should see is hidden. A new bundle
      starts at **Everyone**, or at **Admins only** in a strict viewer
      ([Who sees what](../admins/who-sees-what.md)).

# The viewer

- [ ] It runs at its own address with HTTPS.
- [ ] The first admin exists and `OKF_SETUP_TOKEN` is removed. The status
      page confirms it.
- [ ] The source reads without failure on the status page, and a test
      push arrives within a minute, or at once with the webhook.
- [ ] The library has a title, the bundles stand in folders, and one
      bundle is in focus if you want one.
- [ ] The layout carries your name and colours.
- [ ] The extensions you do not use are switched off.
- [ ] The backup runs, and its archives are copied off the server.

# The people

- [ ] You decided how accounts come about: by you alone, by sign-up
      with approval, or by open sign-up with e-mail and a captcha.
- [ ] You decided whether guests see the comments.
- [ ] Someone reads and archives new comments regularly.
- [ ] Agents that should read the bundles have an account with the role
      agent and a key, and you know who holds each key.
- [ ] If your bundle has skills, you approved its plugins, the page
      **Plugins** lists them and the command for your address works.

Then send the address. A link to a single page,
`/bundles/<bundle>/read/<path>`, is often the best way in for a reader.
