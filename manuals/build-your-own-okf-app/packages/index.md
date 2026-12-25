# The packages

One page per package, with the modules an application calls most. The
comment at the top of each module in `packages/` has the details.

A module is imported by its path, such as `@okfmono/okf-index/search`.

* [okf](okf.md) - The reading core. It reads a bundle, resolves its links and names what does not follow OKF.
* [okf-scp](okf-scp.md) - The reader of the OKF Structured Concept Profile, with ids, revisions, languages and relations of concepts.
* [okf-sources](okf-sources.md) - Fetching bundles from folders, zip files, Git repositories and web services.
* [okf-producer](okf-producer.md) - The frame for a converter from another format to OKF, with a web service and writing into a repository.
* [okf-index](okf-index.md) - The SQLite index with the search, the contents, the tags and the graph of all bundles.
* [okf-embeddings](okf-embeddings.md) - A search by meaning with a language model that runs on your own computer.
* [okf-react](okf-react.md) - The React components of a reading application, their words in two languages and the style sheet.
* [okf-styles](okf-styles.md) - Fonts and style variants, the shipped one and those an admin makes.
* [okf-accounts](okf-accounts.md) - Accounts with the roles user, admin and agent, their sessions and API keys.
* [okf-comments](okf-comments.md) - Comments and ratings on the pages of bundles.
* [okf-mcp](okf-mcp.md) - The MCP server that lets an AI agent search and read the bundles.
* [okf-plugins](okf-plugins.md) - Plugins for Claude Code and Codex, made from the skills in a bundle.
* [okf-next](okf-next.md) - Accounts, comments, MCP and more as ready pages, actions and routes for Next.js.
