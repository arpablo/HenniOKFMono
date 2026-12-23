---
type: Guide
title: What you build
description: The application of the tutorial, its steps, the packages behind them and what your computer needs.
tags: [tutorial, packages, overview]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:40:00Z" }
---

# A wiki for a small team

A team writes down how it works. The pages are Markdown files in a folder,
and together they form a **bundle** in the
[Open Knowledge Format](https://okf.md), OKF for short. The application you
build reads that folder. It starts as a command and ends as a wiki.

| Step | What the application can do | Packages that join |
| --- | --- | --- |
| [1. Check](step-1-check.md) | list the pages of a bundle and say what is wrong with it | `okf` |
| [2. Search](step-2-search.md) | fetch bundles from folders, zip files and Git, and search them | `okf-sources`, `okf-index` |
| [3. Read](step-3-read.md) | show the pages as a website | `okf-react`, `okf-styles` |
| [4. Agents](step-4-agents.md) | let an AI agent search and read over MCP | `okf-mcp` |
| [5. Team wiki](step-5-team-wiki.md) | accounts, comments, and an agent that proposes new versions of pages | `okf-next`, `okf-accounts`, `okf-comments` |

Two more steps leave the wiki. You no longer write the code yourself, a
coding agent does, and the application is a new one:

| Step | What happens | Application |
| --- | --- | --- |
| [6. Build with an agent](step-6-build-with-an-agent.md) | an agent builds an application from one request | a list of the pages that need attention |
| [7. Change with an agent](step-7-change-with-an-agent.md) | another request changes it, and you read the change | the list names pages before they are stale |

You can start with step 6 if you do not want to write code. The steps
before it help you to understand what the agent wrote.

# The code

The finished code of every step lies in the folder `tutorial/` of the
[repository](https://github.com/arpablo/HenniOKFMono). You can type along
or start from any finished step. The example bundle of the first five steps
is the Team Handbook in `tutorial/handbook/`, four pages of a made-up team.
Steps 6 and 7 read the bundles in `examples/`.

# What you need

- **Node.js 22.18 or newer.** From this version on it runs TypeScript files
  directly, so the command line needs no build.
- **Git**, to clone the repository.
- **A coding agent**, for steps 6 and 7 only, such as
  [Claude Code](https://code.claude.com).

The packages live in the repository and are used there. They are in no
registry. Clone it and install everything once:

```bash
git clone https://github.com/arpablo/HenniOKFMono.git
cd HenniOKFMono
npm ci
```

# A place for your own application

Your application gets a folder in `apps/`, beside the viewer. Every folder
there is a workspace, so it finds the packages by their name. For the first
step it needs one file, `apps/team-wiki/package.json`:

```json
{
  "name": "team-wiki",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "dependencies": {
    "@okfmono/okf": "*"
  }
}
```

The `*` means the version that lies in the repository. Run
`npx npm@11 install` in the root after you create the file or add a package. When you
pull a newer state of the repository, your application gets the newer
packages with it.
