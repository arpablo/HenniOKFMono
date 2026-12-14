# OKF monorepo

Reusable TypeScript packages for applications that work with bundles in
the [Open Knowledge Format](https://okf.md) (OKF).

| Package | What it does |
| --- | --- |
| `@okfmono/okf` | reads a bundle and checks it against every consumer rule of OKF v0.3: front matter, the resolver, the metadata model, trust and lifecycle, the outline, findings |
| `@okfmono/okf-scp` | reads the OKF Structured Concept Profile of a bundle, as an extension of the reading core: concept ids, revisions, languages and relations |
| `@okfmono/okf-sources` | brings bundles from a directory, a zip file or a Git repository (GitHub, Gitea, any host over HTTP), each with one bundle or several |
| `@okfmono/okf-index` | builds a SQLite index from read bundles, searches it with facets of trust and lifecycle, gives the graph of a bundle or a page and the tags of the pages |
| `@okfmono/okf-react` | renders pages in React: Markdown, trust display, contract card, findings, sources, navigation, "Linked from", search results, the tag cloud, the graph of a bundle or a page, the image viewer, the forms of accounts and comments, the choice and the editor of the style variants, with a shared style sheet for Tailwind CSS 4 and labels in English and German |
| `@okfmono/okf-styles` | the style variants OKF, Standard and Elegant, three bundled fonts, custom variants an admin makes, and the choice for everyone |
| `@okfmono/okf-accounts` | accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions and the API keys of agents |
| `@okfmono/okf-comments` | comments of users on the pages of a bundle |
| `@okfmono/okf-embeddings` | a semantic search with a local embedding model, where an application names one |
| `@okfmono/okf-mcp` | an MCP server over the index for agents with an API key, with tools to read and answer comments: the protocol 2026-07-28 with skills, and the revisions of 2025 without a session |
| `@okfmono/okf-next` | accounts, comments, style variants and the MCP endpoint in Next.js: the environment, server actions, pages, the routes of the accounts, of the style variants and of MCP |

The application built from them is the **OKF Viewer** in
`apps/bundle-viewer`: it shows the bundles of its sources, sorted into
folders, or the bundles of one path. It has a tag cloud and the
graph view, sign-in with the roles user, admin and agent, a comment mode on
every page, the user management at `/users`, and the MCP endpoint `/mcp`
for agents with an API key; the first admin is created on the page
`/sign-in` with the setup token `OKF_SETUP_TOKEN`. [`examples/`](examples/README.md) holds twelve example bundles,
five that break the rules on purpose, and a library file for them:

```bash
npm ci
npm run check
npm run viewer                          # the examples, http://localhost:3382
npm run viewer -- <path-to-bundle>      # one bundle, which the start page opens
npm run viewer -- <directory-of-bundles> # one bundle per subdirectory
npm run viewer -- <path-to-library.json> # the full start configuration
npm run test:e2e   # the browser tests
```

The library file names the sources and the folders with their bundles,
flat or as an outline; the handbook describes it with examples in
[`manuals/henniokf-manual/installation/start-configuration.md`](manuals/henniokf-manual/installation/start-configuration.md),
the code in [`knowledge/apps/bundle-viewer.md`](knowledge/apps/bundle-viewer.md).

[`INSTALL.md`](INSTALL.md) puts the OKF Viewer on a VPS with Docker and
Traefik, step by step.

The folder [`knowledge/`](knowledge/index.md) is an OKF bundle that
explains the structure and the packages of this repository, for people and
for language models. Start with
[`knowledge/guide/start-here.md`](knowledge/guide/start-here.md).

The folder [`manuals/`](manuals/) holds more bundles for the people
who use the viewer: the OKF Viewer Quickstart
([`henniokf-quickstart`](manuals/henniokf-quickstart/index.md)), the viewer
and OKF in plain words for beginners, the OKF Viewer Manual
([`henniokf-manual`](manuals/henniokf-manual/index.md)), the handbook for
guests, users, admins and language models, with the quick installation
and the installation with Docker, the article Introducing the OKF Viewer,
the draft of the OKF Structured Concept Profile and the types of the
extensions of the viewer, `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and
`OKF-Hazard`.

Licensed under the Apache License 2.0; see [LICENSE](LICENSE) and
[NOTICE](NOTICE).
