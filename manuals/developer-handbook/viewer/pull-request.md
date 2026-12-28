---
type: Guide
title: Before you open a pull request
description: A list to go through before others look at a change, what the check on GitHub does, and how a change reaches a running viewer.
tags: [contributing, git, pull-request]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# The list

- [ ] `npm run check` is green.
- [ ] The browser tests of the pages you changed are green
  ([Test a change](tests.md)).
- [ ] Every new text is there in English and in German.
- [ ] The documentation says what the viewer does now. The page has a new time in
  `generated`, and the `log.md` of its bundle has a line.
- [ ] A change of a component or of the style sheet is described on its page in
  this handbook, under [The interface](../interface/index.md).
- [ ] A new module stands in `context/inventory/`, and a decision in
  `context/decisions/`.
- [ ] No password, token, private name or address is in the change.
- [ ] `git status` shows only files that belong to it. Add them by name.

`next dev` may write a block of rules for agents into `AGENTS.md` in the root. Take
it out again before you commit.

# Commit and push

```bash
git add <file> <file>
git commit -m "Let the admin switch off the reader for maps"
git push -u origin my-change
```

The first line of the message says what the change does, as an order. More
sentences below it say why.

If you cannot write into the repository, make a fork on GitHub and push there.
Then open the pull request from your fork.

# What a good pull request says

1. What a reader, an admin or an agent notices.
2. Why it is needed.
3. How you tested it, and what you could not test.

A picture helps when the interface changed. Two small pull requests are easier to
review than a large one.

# What GitHub checks

The workflow **Check** runs `npm run check` and the browser tests in Chromium, on
Linux. It runs for each push to the pull request.

It does not build the Docker images. When you change something in `docker/`, start the
workflow **Image** by hand on your branch. It builds and tries both images and
publishes nothing from a branch.

```bash
gh workflow run image.yml --ref my-change
```

Windows, Firefox, WebKit and the load test run only for a release. Start
`windows.yml` or `long.yml` in the same way when your change could matter there.

# After the merge

A green `main` becomes the image `latest`. A server gets it with its next update,
as the page "Updating the viewer" of the bundle **OKF Viewer Documentation**
describes. Numbered versions are made on purpose, see
[Releases and images](releases.md).
