# OKF monorepo

Reusable TypeScript packages for applications that work with bundles in
the [Open Knowledge Format](https://okf.md) (OKF).

| Package | What it does |
| --- | --- |
| `@okfmono/okf` | reads a bundle and checks it against every consumer rule of OKF v0.3: front matter, the resolver, the metadata model, trust and lifecycle, the outline, findings |
| `@okfmono/okf-scp` | reads the OKF Structured Concept Profile of a bundle, as an extension of the reading core: concept ids, revisions, languages and relations |
| `@okfmono/okf-sources` | brings bundles from a directory, a zip file, a Git repository (GitHub, Gitea, any host over HTTP) or a web service, each with one bundle or several |
| `@okfmono/okf-producer` | what a converter from another format to OKF needs besides that format: a web service for the viewer, writing into a folder or a Git repository, versions and a check |
| `@okfmono/okf-index` | builds a SQLite index from read bundles, searches it with facets of trust and lifecycle, gives the graph of a bundle or a page and the tags of the pages |
| `@okfmono/okf-react` | renders pages in React: Markdown, trust display, contract card, findings, sources, navigation, "Linked from", search results, the tag cloud, the graph of a bundle or a page, the image viewer, the forms of accounts and comments, the choice and the editor of the style variants, with a shared style sheet for Tailwind CSS 4 and labels in English and German |
| `@okfmono/okf-styles` | the style variant OKF, three bundled fonts, custom variants an admin makes, and the choice for everyone |
| `@okfmono/okf-plugins` | turns the skills of a bundle (the types `OKF-Skill` and `OKF-Plugin`) into plugins for Claude Code and Codex, with a marketplace |
| `@okfmono/okf-accounts` | accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions and the API keys of agents |
| `@okfmono/okf-comments` | comments of users on the pages of a bundle |
| `@okfmono/okf-embeddings` | a semantic search with a local embedding model, where an application names one |
| `@okfmono/okf-mcp` | an MCP server over the index for agents with an API key, with tools to read and answer comments, for the protocol 2026-07-28 with skills and for the revisions of 2025 without a session |
| `@okfmono/okf-next` | accounts, comments, style variants, the visibility of bundles, MCP and plugins in Next.js, with the environment, server actions, pages and routes |

A converter from a vault of Obsidian to a bundle stands in
[`apps/obsidian-okf`](apps/obsidian-okf/README.md), one from a table in a CSV
file in [`apps/csv-okf`](apps/csv-okf/README.md).

The application built from them is the **OKF Viewer** in
`apps/bundle-viewer`. It shows the bundles of its sources, sorted into
folders, or the bundles of one path. It has a search, a tag cloud, the
graph view, hazards, maps and embeds of one page in another. Sign-in
knows the roles user, admin and agent. Users comment on every page and
rate pages with stars. Agents reach the MCP endpoint `/mcp` with an API
key, and the skills of a bundle become plugins at `/plugins`. The first
admin is created on the page `/sign-in` with the setup token
`OKF_SETUP_TOKEN`.

A new bundle is seen by everyone. An admin hides it from guests or from
everyone but the admins at `/settings/visibility`. With
`OKF_VISIBILITY_STRICT=true` a new bundle is seen by the admins only until an
admin releases it. The viewer
keeps no reading history. It counts how often the start page and the
welcome page are opened per day, as numbers without names, for the admin at
`/status`.

[`examples/`](examples/README.md) holds eight example bundles and a
library file for them. More are in
[HenniOKFExamples](https://github.com/arpablo/HenniOKFExamples). [`faulty-examples/`](faulty-examples/README.md)
holds five bundles that break the rules on purpose, so that the findings
of the viewer can be seen.

```bash
npm ci
npm run check
npm run viewer                          # the examples, http://localhost:3382
npm run viewer -- <path-to-bundle>      # one bundle, which the start page opens
npm run viewer -- <directory-of-bundles> # one bundle per subdirectory
npm run viewer -- <path-to-library.json> # the full start configuration
npm run check-bundle -- <path-to-bundle> # its findings, without starting the viewer
npm run test:e2e   # the browser tests
```

The library file names the sources and the folders with their bundles,
flat or as an outline. The documentation describes it with examples in
[`manuals/okf-viewer-documentation/installing/start-configuration.md`](manuals/okf-viewer-documentation/installing/start-configuration.md).

The viewer runs with Node.js on Windows, macOS and Linux without a
compiler. The [releases](https://github.com/arpablo/HenniOKFMono/releases)
hold tested versions with a Docker image for `amd64` and `arm64`.
[Releases and images](manuals/developer-handbook/viewer/releases.md) says how a
release is made.

[`INSTALL.md`](INSTALL.md) leads to the page for every way to install the OKF
Viewer, on your own computer or on a VPS with Docker and Traefik.

The folder [`manuals/`](manuals/) holds six OKF bundles.

- Welcome to the OKF Viewer
  ([`welcome-to-the-okf-viewer`](manuals/welcome-to-the-okf-viewer/index.md))
  is the place to start. It explains OKF and the profile SCP in plain words,
  leads to the right manual and says what is new in each release.
- The OKF Viewer Documentation
  ([`okf-viewer-documentation`](manuals/okf-viewer-documentation/index.md))
  holds three manuals over the same pages. Up and Running is the shortest way
  to a bundle of your own, the User Manual serves readers and authors, and the
  Admin Handbook covers the installation, the daily work and the converters
  for Obsidian and CSV files.
- The OKF Viewer Developer Handbook
  ([`developer-handbook`](manuals/developer-handbook/index.md)) shows how to
  make a layout, write a rule, change the viewer, build an application of your own on the
  packages and write a converter.
- Introducing the OKF Viewer
  ([`introducing-okf-viewer`](manuals/introducing-okf-viewer/index.md)) is a
  series of seven articles on how the viewer came about.
- Two specifications, the draft of the
  [OKF Structured Concept Profile](manuals/okf-structured-concept-profile/index.md)
  and the types of the [extensions of the viewer](manuals/okf-viewer-extensions/index.md),
  `OKF-Map`, `OKF-Skill`, `OKF-Plugin`, `OKF-Hazard`, `OKF-Typedef`,
  `OKF-Tagdef` and `OKF-Rule`.

Licensed under the Apache License 2.0. See [LICENSE](LICENSE) and
[NOTICE](NOTICE).
