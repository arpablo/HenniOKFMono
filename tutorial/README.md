# Build your own OKF app

The code of the tutorial in `manuals/developer-handbook/tutorial`. One
application grows here from a command line to a team wiki. Every folder
holds the finished state of one step and runs by itself.

| Folder | What the application can do |
| --- | --- |
| `step-1-check/` | list the pages of a bundle and check it |
| `step-2-search/` | fetch bundles from the sources of `wiki.json`, index and search them |
| `step-3-read/` | show the bundles of the index as a website in Next.js |
| `step-4-agents/` | serve an AI agent over MCP |
| `step-5-team-wiki/` | accounts with roles, comments, and an agent that proposes new versions of pages |
| `step-6-build-with-an-agent/` | a second application, a list of pages that need attention, built by a coding agent from `BRIEF.md` |
| `step-7-change-with-an-agent/` | the same list with pages that are due soon, changed by an agent from its `BRIEF.md` |
| `handbook/` | the bundle that steps 1 to 5 read |

The steps are workspaces of the repository, so one `npm ci` in the root
installs them all:

```bash
npm ci
cd tutorial/step-1-check
node wiki.ts check ../handbook
```

Your own application gets its own folder in `apps/`.
