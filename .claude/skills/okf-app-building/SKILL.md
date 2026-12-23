---
name: okf-app-building
description: Use when building or extending an application of your own in apps/ on the packages of this repository (@okfmono/okf-*), such as a command line, a website, an MCP server or a team wiki that checks, searches, shows or serves OKF bundles. Not for changes to the OKF Viewer in apps/bundle-viewer.
---

# Building an application on the OKF packages

Do not start from an empty folder. `tutorial/` holds one application in
five finished steps, tested and runnable. Copy the step that comes closest
and change it. The tutorial `manuals/build-your-own-okf-app/` explains
each step, and it decides, not this skill.

## 1. Choose the step

| The application needs | Copy | Read |
| --- | --- | --- |
| to read or check one bundle, no index | `step-1-check` | `step-1-check.md` |
| several bundles, sources, a search, on the command line | `step-2-search` | `step-2-search.md` |
| a website | `step-3-read` | `step-3-read.md` |
| an agent over MCP on the same computer | `step-4-agents` | `step-4-agents.md` |
| accounts, comments, MCP over the network, writing to a bundle | `step-5-team-wiki` | `step-5-team-wiki.md` |

Each step contains the ones before it. Take the smallest that covers the
need and delete what the application does not use. Read only the chapter
of that step, not all of them.

## 2. Set it up

```bash
cp -r tutorial/step-4-agents apps/<name>
rm -rf apps/<name>/.data apps/<name>/.next apps/<name>/node_modules
```

Then, before any other change:

- `package.json`: a `name` and `description` of its own. While two
  workspaces share a name, npm refuses every command.
- `wiki.json`: `../handbook` no longer exists from `apps/`. Name the
  sources of the application, relative to its folder.
- `test/`: `HANDBOOK` and `../handbook` become `../../tutorial/handbook`
  below `STEP`. Delete the tests of what you delete.
- `npx npm@11 install` in the root, also after every new package in
  `dependencies`. npm 10 fails on it.

Run `npx vitest run apps/<name>` once now. It has to be green before you
build on it.

## 3. Find the function

Look for it before you write it. Search, filters, trust, staleness, tags,
graph, table of contents and links exist.

1. `manuals/build-your-own-okf-app/packages/<package>.md` names the modules
   and their main functions.
2. The comment and the exported types at the top of
   `packages/<package>/src/<module>.ts` have the arguments.
3. `manuals/okf-ui-components/` describes the React components.
4. `apps/bundle-viewer/src/` shows a larger use of the same function.

Never open the SQLite file or parse front matter yourself when a package
does it. Never change a package for the need of one application.

## 4. Rules that cost time when missed

- **One function, several faces.** Put the logic into `src/`. The command,
  the page and the MCP tool call it. That also keeps it testable.
- `src/` runs in plain Node.js: a relative import names its extension
  (`./library.ts`), and nothing from `okf-react` or `okf-next` is imported
  there.
- Pages import the index from `app/library.ts` only, which calls
  `openLibrary()` first. Without that call every answer is empty and
  no error appears.
- A page that reads the index has `export const dynamic = "force-dynamic"`
  or reads `searchParams`. Otherwise the build freezes its content.
- The index runs on the server. A component with `"use client"` gets data
  as props and imports nothing from `okf-index`.
- Every package in use, also one that comes along with another, stands in
  `transpilePackages`. `better-sqlite3` stays in `serverExternalPackages`.
- With step 5 every page calls `member()` and every route checks by
  itself. The layout does not protect a page.
- In the command `mcp` standard output belongs to the protocol: no
  `console.log()`.
- A bundle can come from a stranger. An address is looked up in the index
  and never becomes a path, and media keep their
  `content-security-policy`.

An error that is not here: `manuals/build-your-own-okf-app/pitfalls.md`.

## 5. What the steps leave out

Add these when the application needs them:

- **A source added while the website runs.** The steps read `wiki.json`
  once, at the start. After a `sync` the pages of a new source are listed,
  but open without text. In `src/library.ts` read the list anew:
  `bundleRoot: (bundle) => bundleRootOf(readSources(), options)(bundle)`.
- **Citations.** A footnote links to a source of the page, and the reading
  page of the steps does not show the sources. `SourcesPanel` of
  `@okfmono/okf-react/trust` does.
- **A deprecated page and its replacement:** `DeprecatedBanner`, same module.
- **Embeds and safety messages:** the reading page shows an embed as a
  link. `apps/bundle-viewer/src/components/reading-page.tsx` uses all of
  these components.

## 6. Check it

Write tests in `apps/<name>/test/`, modelled on those of the step. Then:

```bash
npx prettier --write apps/<name>
npx eslint apps/<name>
npx tsc --noEmit -p apps/<name>    # step 3 and later
npx vitest run apps/<name>
npm run build --workspace=<name>   # step 3 and later
```

`npm run typecheck` in the root does **not** see `apps/<name>/app/`, so a
green `npm run check` says nothing about the pages.

While you build, the tests of the application are enough, since it changes
no package. Run `npm run check` once at the end. A test that starts
processes needs a longer limit there, such as
`it("...", { timeout: 60_000 }, ...)`. When a test outside the
application exceeds its time, run that file alone before you look for a
cause.

Last, run it as its user does: call every command, open every page with
`npm run start --workspace=<name> -- -p <port>` and `curl`, and let an MCP
client call every tool, as `test/agents.test.ts` of step 4 does. Stop the
server by its port. `next dev` may have written a block into `AGENTS.md`,
remove it.
