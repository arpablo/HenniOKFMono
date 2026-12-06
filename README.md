# OKF monorepo

Reusable TypeScript packages for applications that work with bundles in
the [Open Knowledge Format](https://okf.md) (OKF).

| Package | What it does |
| --- | --- |
| `@okfmono/okf` | reads a bundle and checks it against every consumer rule of OKF v0.3: front matter, the resolver, the metadata model, trust and lifecycle, the outline, findings |
| `@okfmono/okf-sources` | brings bundles from a directory, a zip file or a Git repository (GitHub, Gitea, any host over HTTP), each with one bundle or several |
| `@okfmono/okf-index` | builds a SQLite index from read bundles, searches it with facets of trust and lifecycle, and gives the graph of a bundle or a page |
| `@okfmono/okf-react` | renders pages in React: Markdown, trust display, contract card, findings, sources, navigation, "Linked from", search results, the graph of a bundle or a page, the image viewer, with a shared style sheet for Tailwind CSS 4 and labels in English and German |

The first application, `apps/bundle-viewer`, is a web application that
shows exactly one bundle:

```bash
npm ci
npm run check
OKF_BUNDLE=<path-to-bundle> npm run dev --workspace=apps/bundle-viewer
# http://localhost:3380; OKF_BUNDLE is a directory or a .zip file
npm run test:e2e   # its browser tests
```

The folder [`knowledge/`](knowledge/index.md) is an OKF bundle that
explains the structure and the packages of this repository, for people and
for language models. Start with
[`knowledge/guide/start-here.md`](knowledge/guide/start-here.md).

Licensed under the Apache License 2.0; see [LICENSE](LICENSE) and
[NOTICE](NOTICE).
