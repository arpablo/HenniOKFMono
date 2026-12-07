# OKF monorepo

Reusable TypeScript packages for applications that work with bundles in
the [Open Knowledge Format](https://okf.md) (OKF).

| Package | What it does |
| --- | --- |
| `@okfmono/okf` | reads a bundle and checks it against every consumer rule of OKF v0.3: front matter, the resolver, the metadata model, trust and lifecycle, the outline, findings |
| `@okfmono/okf-sources` | brings bundles from a directory, a zip file or a Git repository (GitHub, Gitea, any host over HTTP), each with one bundle or several |
| `@okfmono/okf-index` | builds a SQLite index from read bundles, searches it with facets of trust and lifecycle, gives the graph of a bundle or a page and the tags of the pages |
| `@okfmono/okf-react` | renders pages in React: Markdown, trust display, contract card, findings, sources, navigation, "Linked from", search results, the tag cloud, the graph of a bundle or a page, the image viewer, the forms of accounts and comments, the choice and the editor of the style variants, with a shared style sheet for Tailwind CSS 4 and labels in English and German |
| `@okfmono/okf-styles` | the style variants OKF, Standard and Elegant, three bundled fonts, custom variants an admin makes, and the choice for everyone |
| `@okfmono/okf-accounts` | accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions and the API keys of agents |
| `@okfmono/okf-comments` | comments of users on the pages of a bundle |
| `@okfmono/okf-mcp` | an MCP server over the index for agents with an API key, with tools to read and answer comments: the protocol 2026-07-28 with skills, and the revisions of 2025 without a session |
| `@okfmono/okf-next` | accounts, comments, style variants and the MCP endpoint in Next.js: the environment, server actions, pages, the routes of the accounts, of the style variants and of MCP |

The application `apps/bundle-viewer` is built from them: it shows the
bundles of its sources, sorted into folders, or with `OKF_BUNDLE` exactly
one bundle, which its start page then opens. It has a tag cloud and the
graph view, sign-in with the roles user, admin and agent, a comment mode on
every page, the user management at `/users`, and the MCP endpoint `/mcp`
for agents with an API key; the first admin is created on the page
`/sign-in` with the setup token `OKF_SETUP_TOKEN`. [`examples/`](examples/README.md) holds five example bundles
and a library file for them:

```bash
npm ci
npm run check
OKF_LIBRARY=<path-to-library.json> npm run dev --workspace=apps/bundle-viewer
# http://localhost:3382; see knowledge/apps/bundle-viewer.md
OKF_LIBRARY=../../examples/library.json npm run dev --workspace=apps/bundle-viewer
OKF_BUNDLE=<path-to-bundle> npm run dev --workspace=apps/bundle-viewer
# one bundle, a directory or a .zip file
npm run test:e2e   # the browser tests
```

[`INSTALL.md`](INSTALL.md) puts the bundle viewer on a VPS with Docker and
Traefik, step by step.

The folder [`knowledge/`](knowledge/index.md) is an OKF bundle that
explains the structure and the packages of this repository, for people and
for language models. Start with
[`knowledge/guide/start-here.md`](knowledge/guide/start-here.md).

The folder [`manuals/`](manuals/) holds two more bundles for the people
who use the viewer: [`henniokf-quickstart`](manuals/henniokf-quickstart/index.md),
the viewer and OKF in plain words for beginners, and
[`henniokf-manual`](manuals/henniokf-manual/index.md), the handbook for
guests, users, admins and language models, with the quick installation
and the installation with Docker.

Licensed under the Apache License 2.0; see [LICENSE](LICENSE) and
[NOTICE](NOTICE).
