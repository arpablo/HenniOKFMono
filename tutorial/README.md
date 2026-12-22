# Build your own OKF app

The code of the tutorial in `manuals/build-your-own-okf-app`. One
application grows here from a command line to a team wiki. Every folder
holds the finished state of one step and runs by itself.

| Folder | What the application can do |
| --- | --- |
| `step-1-check/` | list the pages of a bundle and check it |
| `step-2-search/` | fetch bundles from the sources of `wiki.json`, index and search them |
| `step-3-read/` | show the bundles of the index as a website in Next.js |
| `step-4-agents/` | serve an AI agent over MCP |
| `step-5-team-wiki/` | accounts with roles, comments, and an agent that proposes new versions of pages |
| `handbook/` | the bundle that every step reads |

The steps are workspaces of the repository, so one `npm ci` in the root
installs them all:

```bash
npm ci
cd tutorial/step-1-check
node wiki.ts check ../handbook
```

Your own application gets its own folder in `apps/`.
