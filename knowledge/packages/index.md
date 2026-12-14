# Packages

One page per package: what it is for, its modules with their exports, how
it behaves, and its tests. The order goes from the bottom of the
[Package graph](../structure/package-graph.md) upwards.

# Pages

* [@okfmono/okf](okf.md) - The reading core: front matter, timestamps, actors, the one resolver, the metadata model, trust and lifecycle, the outline, the bundle reader, findings.
* [@okfmono/okf-scp](okf-scp.md) - The OKF Structured Concept Profile as an extension of the reading core: the reader of concept ids, revisions, languages and relations of a bundle.
* [@okfmono/okf-sources](okf-sources.md) - Where bundles come from: a directory, a zip file or a Git repository, each with one bundle or several; the list of sources, fetching, unpacking.
* [@okfmono/okf-index](okf-index.md) - The SQLite index of read bundles, its configuration, reading it, the full-text search with facets, the graph of a bundle or a page, the views a reading page needs.
* [@okfmono/okf-accounts](okf-accounts.md) - Accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions and the API keys of agents, in one SQLite file.
* [@okfmono/okf-comments](okf-comments.md) - The comments of signed-in accounts on a page of a bundle, in the database of the accounts.
* [@okfmono/okf-embeddings](okf-embeddings.md) - Local text embeddings for a semantic search: a model profile, the encoder, the vector store and the ranking by meaning.
* [@okfmono/okf-mcp](okf-mcp.md) - An MCP server over the index for agents, in the protocol 2026-07-28 with skills and in stateless Streamable HTTP of the 2025 era.
* [@okfmono/okf-plugins](okf-plugins.md) - Plugins for Claude Code and Codex from the concepts of the types OKF-Skill and OKF-Plugin: the files of a plugin, a marketplace, a zip file without a clock and the instructions for an agent.
* [@okfmono/okf-styles](okf-styles.md) - The style variants OKF, Standard and Elegant, three bundled fonts, custom variants with their checks, the script before the first paint and the storage of the choice of the admin.
* [@okfmono/okf-react](okf-react.md) - React components for a page of a bundle and the pages around it: the Markdown renderer, trust display, contract card, head line, findings, sources, navigation, "Linked from", search results, the graph of a bundle or a page, the image viewer; a shared style sheet for Tailwind CSS 4; labels in English and German.
* [@okfmono/okf-next](okf-next.md) - The accounts, comments and MCP endpoint in Next.js: configuration, session cookie, server actions, the route of MCP and the pages of accounts.
