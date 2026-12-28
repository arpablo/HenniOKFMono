---
type: Reference
title: When something does not work
description: Known stumbling blocks while changing the viewer or building an application, with the cause and the way out.
tags: [troubleshooting, development]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# Installing

**A package of the repository is not found.** Your folder has to lie in
`apps/`, and the package has to stand in its `dependencies`. Then run
`npx npm@11 install` in the root.

**`npm install` ends with "Cannot read properties of null (reading
'edgesOut')".** That is npm 10. Use `npx npm@11 install` when you add
something and `npm ci` when you only install.

# Changing the viewer

**`npm run check` stops at Prettier.** The code is formatted in another way. Run
`npm run format`, or `npx prettier --write <file>` for one file.

**The port 3382 is taken.** Another viewer still runs. Stop it where you started
it, or take another port with `PORT=3400 npm run viewer`.

**A new word shows no text in one language.** Each text needs an entry in both label
sets. `npm run typecheck` names the missing one.

**The browser tests find no browser.** Run `npx playwright install chromium` in
`apps/bundle-viewer`. Do not update Playwright alone, since a version belongs to a
fixed browser.

**A new class has no effect.** A class `okf-*` needs its rule in
`packages/okf-react/src/styles.css` ([Style sheet and tokens](../interface/styling.md)).

# The command line

**Node.js does not know the file extension `.ts`.** Your version is older
than 22.18. `node --version` shows it.

**A module is not found although the file is there.** When Node.js runs
TypeScript directly, a relative import names the whole file, such as
`./src/list.ts`. Imports from `okf-react` and `okf-next` need a build and do
not work on the command line.

**The search finds nothing at all.** Either `sync` has not run, or
`configureIndex()` was not called before the first question. Without it the
packages act as if there were no index.

# The website

**Next.js stops at a file of a package.** The packages are TypeScript, so
each one belongs into `transpilePackages` in `next.config.ts`, also those
that come along with another.

**The build stops at `better-sqlite3`.** It is a native module and belongs
into `serverExternalPackages`.

**A page has the right text but no layout.** Tailwind CSS makes only the
classes it sees. For the pages of `okf-next` the style sheet needs the line
`@source "../../../packages/okf-next/src";`, as in
[step 5](../tutorial/step-5-team-wiki.md).

**`next dev` says that another one is running.** An earlier one was not
stopped. End it by its port, then start again.

**A setting is there on one page and gone on another.** Next.js can load a
module several times. A value in a plain variable then exists several
times too. Keep it on `globalThis` or in a file.

# Agents

**The agent does not connect to the command of
[step 4](../tutorial/step-4-agents.md).** The output of the command belongs to the
protocol. One `console.log()` of your own breaks it. Write messages with
`console.error()`.

**The agent finds no index.** It starts the command from a folder of its
own. Name the folder of the wiki in the command, or change into it as step 4
does.

**The server answers 401.** The key is missing, wrong or revoked. An admin
makes a new one on the page `/users`.
