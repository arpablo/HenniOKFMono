# Inventory: tests, examples, Docker and the frame

## Tests

| File | What |
| --- | --- |
| `packages/okf-index/test/graph.test.ts` | the graph of a bundle and of a page |
| `packages/okf-index/test/recent.test.ts` | the pages by their last change |
| `packages/okf-index/test/profile.test.ts` | the Structured Concept Profile in the index |
| `packages/okf-index/test/index-map.test.ts` | the map an index makes: order, groups, each page once, folders without an index |
| `packages/okf-index/test/view.test.ts` | the view of a bundle: one read of the outline, position, neighbours and breadcrumb, also with a map |
| `packages/okf-index/test/page-findings.test.ts` | the number of findings of one page against the list of its bundle |
| `packages/okf-index/test/tags.test.ts` | the tag cloud and the pages of a tag |
| `packages/okf-index/test/scope.test.ts` | the scope of a reader: a hidden bundle left out of every read |
| `packages/okf-index/test/type-pages.test.ts` | the concepts of a type |
| `packages/okf-index/test/okf-trust.test.ts` | tiers, staleness, replacements on the index of the fixtures |
| `packages/okf-index/test/search.test.ts` | the search |
| `packages/okf-index/test/reuse.test.ts` | an index that takes over unchanged bundles against one built in full, row for row, and what makes a bundle be read again |
| `packages/okf-index/test/words.test.ts` | the slips between two words |
| `tests/search-quality.test.ts`, `tests/search-questions.ts` | 60 searches of readers and how often a right page is among the first five hits |
| `packages/okf-react/test/concept-panel.test.tsx` | the places of the panel "Concept" for the comment mode |
| `packages/okf-react/test/components.test.tsx` | findings, sources, navigation, "Linked from", search parts |
| `packages/okf-react/test/graph.test.tsx` | legend, list, notices, local graph and viewer before opening |
| `packages/okf-react/test/labels.test.ts` | the labels |
| `packages/okf-react/test/search-field.test.tsx` | the search before any click: the closed magnifier |
| `packages/okf-react/test/accounts.test.tsx` | the components of accounts and tokens |
| `packages/okf-accounts/test/accounts.test.ts` | roles, the first admin, accounts, the last admin, API keys, who sends a request, trusted origins, the sign-in limit per user name |
| `packages/okf-accounts/test/limits.test.ts` | the request limits and running MCP requests |
| `packages/okf-accounts/test/origins.test.ts` | the check of the origin outside the test mode of Better Auth |
| `packages/okf-accounts/test/self-service.test.ts` | signing up, the approval, a forgotten password, a new address, the captcha |
| `packages/okf-comments/test/comments.test.ts` | the checks, the roles, replies, states and the earlier table of the comments, and the comments of a hidden bundle |
| `packages/okf-mcp/test/browse.test.ts` | `search` without a query: order, total, limit, hidden bundles, and one location lookup only for the pages it answers; mode and total under tags |
| `packages/okf-mcp/test/images.test.ts` | what `read_image` gives of a file and what it refuses |
| `packages/okf-mcp/test/mcp.test.ts` | the MCP server with modern and older clients, its comment tools, and reading without a key |
| `packages/okf-plugins/test/plugins.test.ts` | the zip file, the links of a body, the plugins, their files, the marketplaces, the instructions |
| `packages/okf-styles/test/styles.test.ts` | the variants, fonts, schema, CSS, script and storage |
| `packages/okf-next/test/paths.test.ts` | the addresses of accounts |
| `packages/okf-next/test/contract.test.ts` | the own address, llms.txt, OpenAPI, the instructions for agents |
| `packages/okf-next/test/mcp-comments.test.ts` | the comments of the MCP tools with real accounts |
| `packages/okf-next/test/version.test.ts` | the release, the commit and the time of the build |
| `packages/okf-next/test/sync-route.test.ts` | `POST /sync`, its trusted origins and its limit |
| `packages/okf-next/test/mcp-route.test.ts` | the limit of MCP per agent account, and per address without a key |
| `packages/okf-next/test/mcp-public.test.ts` | the value of `OKF_MCP_PUBLIC` and the address of a request |
| `packages/okf-next/test/instance-env.test.ts` | trusted origins, limits, signing up, the mail server and the captcha from the environment, the texts of a message |
| `packages/okf-react/test/comment-list.test.tsx` | the address of the place of a comment |
| `packages/okf-react/test/comment-place.test.ts` | finding a place again by its excerpt |
| `packages/okf-next/test/comments-route.test.ts` | the routes of the comments, guests, their limit |
| `packages/okf-next/test/bundle-visibility.test.ts` | the levels of the bundles and what each role sees |
| `packages/okf-next/test/guest-access.test.ts` | the access of guests, the own style variant and its route |
| `apps/bundle-viewer/test/desktop-rules.test.ts` | the rule bundle of the desktop application: its rules count, and it stays out of the lists |
| `apps/bundle-viewer/test/check-bundle.test.ts` | the check of bundles without a viewer, and the exit codes of its command |
| `apps/bundle-viewer/test/contract.test.ts` | the list of routes against the route files, the three descriptions |
| `packages/okf-react/test/tags.test.tsx` | the tag cloud and the pages of a tag |
| `packages/okf-react/test/reading.test.tsx` | the components |
| `packages/okf/test/check-version.test.ts` | the findings under the declared version |
| `packages/okf/test/coverage.test.ts` | the coverage of a bundle and its gaps |
| `packages/okf/test/older-versions.test.ts` | the notes about OKF 0.1 and 0.2 |
| `tests/checks.test.ts` | the checks of a bundle: one per module of rules, only its own codes |
| `packages/okf/test/rules.test.ts` | the register of the rules: every module once, no code twice, labels, versions |
| `packages/okf/test/findings.test.ts` | codes, severities, conformance |
| `packages/okf/test/okf-bundle.test.ts` | reading a bundle, the outline |
| `packages/okf-scp/test/scp.test.ts` | the Structured Concept Profile |
| `packages/okf-scp/test/hazard-relation.test.ts` | the relation `has-hazard` |
| `packages/okf/test/okf-maps.test.ts` | the extension types and maps |
| `packages/okf/test/okf-embeds.test.ts` | embeds, their findings, the text of an embed, the resolved body |
| `packages/okf-scp/test/embed-language.test.ts` | an embed in another language than its page |
| `packages/okf/test/okf-hazards.test.ts` | hazards, their findings, the block `warning` |
| `packages/okf/test/rule-pages.test.ts` | every key of a rule page with a page that satisfies it and one that breaks it, faulty rules |
| `packages/okf-index/test/rule-pages.test.ts` | the findings of own and shared rules from the index, aliases, conformance, bundles left out or hidden |
| `packages/okf/test/vocabulary.test.ts` | definitions of types and tags, their aliases and findings |
| `packages/okf-index/test/vocabulary.test.ts` | the shared vocabulary in clouds, lists and search, bundles left out or hidden, the report |
| `packages/okf-mcp/test/vocabulary.test.ts` | aliases, definitions, own and shared rules over MCP |
| `packages/okf-index/test/hazards.test.ts` | hazards in the index, by relation and by link |
| `packages/okf/test/okf-examples.test.ts` | the fixtures and, with `OKF_TEST_BUNDLES`, the upstream bundles |
| `packages/okf/test/okf-metadata.test.ts` | the metadata model |
| `packages/okf/test/okf-resolve.test.ts` | the resolver |
| `packages/okf/test/okf-syntax.test.ts` | front matter, timestamps, actors |
| `packages/okf-sources/test/source.test.ts` | the list of sources |
| `packages/okf-sources/test/load.test.ts` | directory, zip and Git sources |
| `packages/okf-sources/test/service.test.ts` | a web service: what is fetched, what is kept, what is refused |
| `packages/okf-producer/test/producer.test.ts` | the framework for converters: sources, versions, the web service read by the viewer, writing into folders and repositories, the command line, `check-source` |
| `apps/obsidian-okf/test/obsidian.test.ts` | the converter for Obsidian: links, texts, properties, what stays out, the configuration of a vault, the example vault as a service and in a folder, the ids |
| `apps/csv-okf/test/csv.test.ts` | the converter for CSV files: reading a table, the configuration, pages, links, provenance, maps, the example table as a service and in a folder |
| `apps/bundle-viewer/test/app.test.ts` | the bundle viewer: configuration, library file, folders, addresses, reading and rebuilding, the library file of `examples/`, the scope of a search |
| `apps/bundle-viewer/test/layouts.test.ts` | the layouts of the viewer against the contract, every fault the check names, the template, the command `new-layout`, the guide and the skill `layout-building` |
| `apps/bundle-viewer/test/layout-files.test.ts` | the list and the style sheet of the layouts against the folders; `npm run layouts` writes them with it |
| `apps/bundle-viewer/test/concept.test.ts` | where `/concept/<id>` leads |
| `apps/bundle-viewer/test/settings-recovery.test.ts` | the library started on a restored backup: what each role sees, what guests may, the featured bundle; an older archive without `visibility.json` |
| `apps/bundle-viewer/test/restart.test.ts` | the index of the run before after a restart, and what makes the viewer build anew |
| `apps/bundle-viewer/test/service-source.test.ts` | a web service in the library: new bundles wait for the admin, only the state of a changed bundle is replaced |
| `apps/bundle-viewer/test/background-index.test.ts` | the last version during a build, the change to the new one, a failed build, changes of the admin meanwhile |
| `apps/bundle-viewer/test/places.test.ts` | comments and ratings on the lasting identity of a page |
| `tests/examples.test.ts` | the bundles of `examples/`, without keys `x-`; the German translation against its English bundle and in one index with them; the faulty bundles with the codes each raises, alone and in the index |
| `tests/extensions.test.ts` | the extensions switched on and off, from the reader to the tools of MCP |
| `tests/sources.test.ts` | from a list of sources to the index |
| `apps/bundle-viewer/test/attention.test.ts` | what the overview of the settings reports, the note of the backup and when it is overdue (`src/lib/attention.ts`, `src/lib/backup.ts`) |
| `tests/backup.test.ts` | the note of each run for the viewer; the backup service once, its restore, the archives kept while backups fail; the service and `docker/backup.sh` with the same parts and every settings file |
| `tests/compose.test.ts` | the options in `docker/compose.local.yml` and `docker/compose.vps.yml`: one list in both, every variable of the page "Settings", valid with all switched on; the converters off by default, read only, the same in both |
| `tests/styles.test.ts` | the style sheet compiled with the Tailwind CLI, also with fonts and variants |
| `tests/load.test.ts` | the statements of an operation in a small and in a large bundle, and the synthetic library |
| `tests/context.test.ts` | the lists of `context/` against their files, and every reference to a decision or determination |
| `tests/tutorial.test.ts` | the code the chapters of the tutorial quote against `tutorial/`, the modules and functions its reference names against `packages/`, and the steps and paths the skill `okf-app-building` names |
| `tutorial/step-1-check/test/wiki.test.ts` | the commands `list` and `check` of the tutorial, run with plain Node.js |
| `tutorial/step-2-search/test/library.test.ts` | `sync` and `search` of the tutorial, a source that is gone, a wrong `wiki.json` |
| `tutorial/step-3-read/test/website.test.tsx` | the pages of the website of the tutorial, rendered on the server: start page, reading page, search, media, addresses without a page |
| `tutorial/step-4-agents/test/agents.test.ts` | the command `mcp` of the tutorial with a client over stdio: sync, search, a page with its address, a page that changed |
| `tutorial/step-5-team-wiki/test/website.test.tsx` | the team wiki with real accounts: a guest is sent to sign in, a member reads and comments, only an admin sees the users, an agent answers over `/mcp` and proposes a text, which only an admin accepts |
| `tutorial/step-5-team-wiki/test/compare.test.ts` | the difference of two texts, line by line |
| `tutorial/step-6-build-with-an-agent/test/` | the review list as a command and as a website: reasons, sync, failed sync, pages, media; `bundles.ts` writes the bundle they read |
| `tutorial/step-7-change-with-an-agent/test/` | the same, with pages that are due within 30 days |
| `tests/package-graph.test.ts` | `context/package-graph.md` against the imports and every `package.json` |
| `apps/bundle-viewer/test/layout-manual.test.ts` | the layouts Harbour and Greenhouse, put together from the code that `manuals/developer-handbook/layouts` quotes, against the check of the layouts |
| `tests/manuals.test.ts` | every bundle of `manuals/`: OKF 0.3, no finding, complete front matter, every page in its `index.md` |
| `tests/source-guide.test.ts` | the service and the converters that `manuals/developer-handbook/converters` quotes, with the tests it gives the reader, run in processes of their own and read as the viewer does; the example lists of its reference |
| `tests/rules-guide.test.ts` | the rule pages, the programs and the rules in code that `manuals/developer-handbook/rules` quotes, with the findings and the texts of mistakes the pages show |
| `tests/pipeline.test.tsx` | from a directory of bundles to a rendered page |

`test-support/plugins/measure.ts` measures standalone delivery under concurrent load.
`test-support/plugins/unzip.ts` reads ZIP entries for exporter and HTTP tests.
`test-support/synthetic-library.mjs`: `writeSyntheticBundle`, `writeSyntheticLibrary`, `MOST`, `COMMON`, `RARE`, `TYPE`.
`test-support/routes.ts`: `routeFiles`. `test-support/service-host.ts`: `startServiceHost`, `HostedBundle`, `ServiceHost`, `sha256`, a web service for Vitest and Playwright. `test-support/build-in-process.ts`: loaded before every test file, builds the index of the viewer without a thread. `test-support/open-index.ts`: loaded before every test file, refuses to remove or replace the open index, as Windows does. `test-support/helpers.ts`: `tempDir`, `cleanUp`, `CASE_SENSITIVE`, `writeFiles`, `makeBundle`, `FIXTURES`, `upstreamBundles`, `setIndex`, `PASSWORD`, `setAccounts`, `signInAs`, `idOf`.

## `examples/`

| File | What |
| --- | --- |
| `okf-acme-retail/`, `okf-stackoverflow/` | the example bundles of the OKF project, Apache 2.0, keys `x-` removed |
| `fina-s1/` | the bundle of a coffee machine, CC BY 4.0, keys `x-` removed |
| `okf-review-skills/` | a skill for writing a bundle and three for reviewing one, a plugin concept, their reference pages and a guide, with the profile, CC BY 4.0 |
| `fina-s2/` | the bundle of a variant of that machine with a steam boiler, made from `fina-s1/`, CC BY 4.0 |
| `fina-s1-scp/`, `fina-s2-scp/` | copies of `fina-s1/` and `fina-s2/` with the map `x-okf-scp` of the Structured Concept Profile; shared pages share their concept id |
| `fina-s1-scp-de/` | the German translation of `fina-s1-scp/` as a parallel bundle, with the same paths, images, concept ids, revisions and relations and the root language `de` |
| `LICENSE-APACHE-2.0`, `THIRD-PARTY.md`, `README.md` | licence, origins and changes, how to show them |
| `library.json` | a library file for `apps/bundle-viewer` with five folders, `../faulty-examples` and `../manuals` (collections) as further sources |
| `library-github.json` | a library from GitHub: all bundles of HenniOKFExamples, and the faulty bundles and manuals of this repository with the token in `OKF_SOURCE_OKFMONO` |

## `faulty-examples/`

| File | What |
| --- | --- |
| `faulty-okf/`, `faulty-okf-no-index/`, `faulty-scp/`, `faulty-scp-copy/`, `faulty-scp-root/` | bundles that break OKF or the profile on purpose; each page names the findings it should raise, CC BY 4.0 |
| `README.md` | what each breaks, how to show them, the licence |

## `docker/`

| File | What |
| --- | --- |
| `Dockerfile`, `Dockerfile.dockerignore` | the image of the bundle viewer from the standalone output |
| `build.sh` | builds the image with `VERSION`, `COMMIT` and `BUILT_AT` |
| `compose.vps.yml` | the bundle viewer behind Traefik on a VPS, after the service `data-owner` |
| `compose.traefik.yml` | Traefik for a VPS without one |
| `vps.env.example`, `sources.env.example` | the templates of `docker/.env` and `docker/sources.env` |
| `compose.local.yml`, `local.env.example` | the viewer on one's own computer with Docker Desktop, and the template of its `.env` |
| `check-image.sh` | starts a built image, asks it for pages, backs up and restores; for the workflows `image.yml` and `release.yml` |
| `Dockerfile.converters`, `Dockerfile.converters.dockerignore` | the image of the converters, the base for a converter of one's own |
| `converters/` | `run.sh`, which starts the converter that is named, and `health.mjs`, the health check of its service |
| `check-converters.sh` | runs each converter of a built image on its example; for the same workflows |
| `release-files.sh` | the zip file of a release with the Compose files, and the head of its notes |
| `backup.sh` | the backup of the data directory, through cron |
| `backup-loop.mjs` | the same as the service `backup` of `compose.vps.yml`, once at its start and then daily, or once with `--once`; old archives go only after a backup that succeeded |
| `library.json` | the empty seed of a library |

## Frame

`package.json` (workspaces, scripts), `package-lock.json`, `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.nvmrc`, `.gitignore`, `.github/workflows/check.yml`, `.github/workflows/image.yml`, `.github/workflows/sync.yml`, `.github/workflows/windows.yml`, `.github/workflows/long.yml`, `.github/workflows/release.yml`, `.npmrc`, `.gitattributes`, `INSTALL.md`, `LICENSE`, `NOTICE`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `apps/README.md`, `knowledge/` (34 files), `manuals/` (two bundles: `henniokf-quickstart`, 12 pages and `images/`; `henniokf-manual`, 33 pages and `images/`, the screenshots of `scripts/manual-screenshots.mjs`).
