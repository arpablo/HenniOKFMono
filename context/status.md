# Status

What exists, since when, and what is open. The text of the entries stands
in one file per topic under `context/status/`, with the same topics as the
decisions. Update after every step: the entry at the top of the file of its
topic, and its row at the top of the list below.

## Open

- Embeds: no embed across bundles and none of an address in the web. The
  articles of `introducing-henniokf` and
  the picture `extensions.png` of the manual show four extensions.

- The tables and the questions of the profile lie in
  `@okfmono/okf-index`, its finding codes and its entry of the register
  in `@okfmono/okf`.

- Pages with hazards carry no mark in the navigation, the search and the
  graph yet.

- The tile "Viewer Configuration" of `/settings` shows in OKF the photo of
  the agents, since it has none of its own.

- Firefox, WebKit and libraries of up to 50,000 pages are tested at a
  release and by hand only.
- The image is built for amd64 only; the backups lie on the VPS only,
  without a copy on another machine; a restore is tried in the workflow
  "Image" and in `tests/backup.test.ts`, not on the VPS.
- A page is identified by the source and name of its bundle and its
  route: a page that moves within its bundle loses its comments and
  ratings. A profile that gives a concept an id, a revision and a
  language (decision 42) is to separate identity from position.
- Finding a place again by its excerpt is tested in Vitest, not in the
  browser.
- The page of findings is tested in the browser with `faulty-okf` only;
  the four other faulty bundles in Vitest. The pictures `about.png` and
  `status.png` of the manual show the earlier list of findings.
- Extensions: on a VPS the
  admin sorts the bundle `okf-viewer-extensions` into its folder at
  `/settings/folders`.
- Plugins: the files follow the documentation of Claude Code and Codex
  and were not installed with either program. No browser test of
  `/plugins`. A plugin of Codex is updated by fetching the zip file
  again, a Git address of the viewer is not built. Delivering a skill
  over MCP is open.
- A dark variant of the tokens.
- Search: stemming was measured and brings little (determination IW).
- Accounts: passkeys are tested only with a virtual authenticator of
  Chromium; no sign-in
  through another provider; the
  transport HTTP+SSE of MCP is not served; MCP is tested with the clients of the SDK, not with Claude
  Code or another agent; agents see every bundle of the index.
- A view of the ratings of all accounts;
  removing a rating whose page left the index; the comment mode on a
  phone in the browser tests; a comment on a single paragraph, table or
  image over MCP (a section or the whole page now).
- Style variants: the editor is tested in the browser only on a desktop;
  a dark variant is not there.
- Sources: fetching from GitHub and Gitea over the network and with a
  token is not tested; downloading a zip file from an address is not part
  of the package.

## Entries

| Date | Entry | File |
| --- | --- | --- |
| 2027-01-02 | links to images open in the image viewer | [reading](status/reading.md) |
| 2027-01-02 | images from the internet | [application](status/application.md) |
| 2027-01-02 | back and forward in the desktop app | [operation](status/operation.md) |
| 2027-01-01 | a chapter on rules in the handbook | [documents](status/documents.md) |
| 2027-01-01 | a rule bundle in the desktop app | [operation](status/operation.md) |
| 2027-01-01 | rules for the whole library | [profile](status/profile.md) |
| 2027-01-01 | rules a bundle states itself | [profile](status/profile.md) |
| 2027-01-01 | the checks in modules | [application](status/application.md) |
| 2027-01-01 | the register of the rules | [application](status/application.md) |
| 2027-01-01 | a source that changed after the check | [reading](status/reading.md) |
| 2027-01-01 | a slider for the size of the tiles | [look](status/look.md) |
| 2027-01-01 | an entry point with what is new | [documents](status/documents.md) |
| 2026-12-31 | a series of seven articles | [documents](status/documents.md) |
| 2026-12-31 | how complete a bundle is | [application](status/application.md) |
| 2026-12-31 | checks against other versions of OKF | [application](status/application.md) |
| 2026-12-30 | the website of the desktop app | [operation](status/operation.md) |
| 2026-12-30 | the user management as a list that unfolds | [accounts](status/accounts.md) |
| 2026-12-30 | the sixth layout, Terracotta | [look](status/look.md) |
| 2026-12-30 | Rhino is called Hippo | [look](status/look.md) |
| 2026-12-29 | the desktop app for one bundle | [operation](status/operation.md) |
| 2026-12-29 | the vocabulary is easier to find | [profile](status/profile.md) |
| 2026-12-29 | a shared vocabulary for types and tags | [profile](status/profile.md) |
| 2026-12-31 | the layout of a PDF can be set | [reading](status/reading.md) |
| 2026-12-31 | the reader for index pages | [reading](status/reading.md) |
| 2026-12-30 | a map as a PDF | [reading](status/reading.md) |
| 2026-12-29 | a map as an e-book | [reading](status/reading.md) |
| 2026-12-29 | the welcome page with the features since 2026-12-22 | [application](status/application.md) |
| 2026-12-28 | the handbook for developers | [documents](status/documents.md) |
| 2026-12-30 | the page rolls away like paper | [reading](status/reading.md) |
| 2026-12-29 | pages turn and concepts unfold | [reading](status/reading.md) |
| 2026-12-28 | the head of a page stays | [reading](status/reading.md) |
| 2026-12-28 | a layout per folder and per bundle | [look](status/look.md) |
| 2026-12-28 | the fifth layout, Cookbook | [look](status/look.md) |
| 2026-12-28 | a hazard in the text or above it | [reading](status/reading.md) |
| 2026-12-28 | the graphs of a page in place of its text | [reading](status/reading.md) |
| 2026-12-28 | the documentation as three manuals | [documents](status/documents.md) |
| 2026-12-28 | small images in a sentence stay in the line | [reading](status/reading.md) |
| 2026-12-28 | Three views in Page details | [reading](status/reading.md) |
| 2026-12-28 | a switch for the reader for maps | [application](status/application.md) |
| 2026-12-27 | Page details stay as they were | [reading](status/reading.md) |
| 2026-12-27 | a switch for the pictures inside SVG files | [application](status/application.md) |
| 2026-12-27 | switches for ratings and related pages | [application](status/application.md) |
| 2026-12-27 | guests and extensions on one page | [application](status/application.md) |
| 2026-12-27 | a reader for maps | [reading](status/reading.md) |
| 2026-12-27 | a map in focus on the start page | [look](status/look.md) |
| 2026-12-27 | standard pictures for folders and bundles in Rhino | [look](status/look.md) |
| 2026-12-27 | the fourth layout, Cortex | [look](status/look.md) |
| 2026-12-26 | a repository of its own for the examples | [repository](status/repository.md) |
| 2026-12-25 | a guide to sources of one's own | [documents](status/documents.md) |
| 2026-12-26 | the guide to knowledge sources in two parts | [documents](status/documents.md) |
| 2026-12-26 | the converters as services in Docker | [operation](status/operation.md) |
| 2026-12-25 | the current page in view in the contents | [reading](status/reading.md) |
| 2026-12-26 | a series of six articles | [documents](status/documents.md) |
| 2026-12-30 | a review older than the file is named | [library](status/library.md) |
| 2026-12-27 | the page of the sources as a short list | [library](status/library.md) |
| 2026-12-26 | one folder of a repository as the source of a converter | [library](status/library.md) |
| 2026-12-26 | a converter for CSV files | [library](status/library.md) |
| 2026-12-26 | a vault says how it is converted | [library](status/library.md) |
| 2026-12-25 | a converter for Obsidian | [library](status/library.md) |
| 2026-12-25 | a framework for converters, and the check of a web service | [library](status/library.md) |
| 2026-12-25 | a web service as a source | [library](status/library.md) |
| 2026-12-25 | one contract for every kind of source | [library](status/library.md) |
| 2026-12-25 | fonts, a picture for bundles and a frame in a layout | [look](status/look.md) |
| 2026-12-25 | a gallery of famous paintings | [documents](status/documents.md) |
| 2026-12-25 | a bundle on changing the viewer in its code | [documents](status/documents.md) |
| 2026-12-24 | a guide, a template and a skill for layouts, step 4 of 4 | [look](status/look.md) |
| 2026-12-24 | Playground and Rhino in their folders, step 3 of 4 | [look](status/look.md) |
| 2026-12-24 | the pictures through the places, step 2 of 4 | [look](status/look.md) |
| 2026-12-24 | the contract of a layout, step 1 of 4 | [look](status/look.md) |
| 2026-12-24 | every option in both Compose files | [application](status/application.md) |
| 2026-12-24 | a cover for the skills | [documents](status/documents.md) |
| 2026-12-24 | three embedding models to choose from | [search](status/search.md) |
| 2026-12-24 | the semantic search on `/status` | [application](status/application.md) |
| 2026-12-24 | the release on `/status` | [application](status/application.md) |
| 2026-12-23 | visits per day on `/status` | [application](status/application.md) |
| 2026-12-23 | `/install.md` asks about the configuration in plain words | [application](status/application.md) |
| 2026-12-23 | the plugin releases as a tile | [agents](status/agents.md) |
| 2026-12-23 | a picture behind the sign-in | [look](status/look.md) |
| 2026-12-23 | the third layout, Rhino | [look](status/look.md) |
| 2026-12-23 | the tutorial, building with an agent | [documents](status/documents.md) |
| 2026-12-23 | skills for bundles, tried with agents | [agents](status/agents.md) |
| 2026-12-23 | a skill for building applications | [repository](status/repository.md) |
| 2026-12-22 | the tutorial, reference and images | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, the proposals of step 5 | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, step 5 without proposals | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, step 4 | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, step 3 | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, step 2 | [documents](status/documents.md) |
| 2026-12-22 | the tutorial, step 1 | [documents](status/documents.md) |
| 2026-12-22 | MCP comments on a section | [agents](status/agents.md) |
| 2026-12-22 | an agent connects itself, `/connect.md` | [agents](status/agents.md) |
| 2026-12-22 | MCP names the related pages | [agents](status/agents.md) |
| 2026-12-22 | a removed bundle stays hidden in the plugins | [agents](status/agents.md) |
| 2026-12-22 | plugins without content of hidden bundles | [agents](status/agents.md) |
| 2026-12-22 | MCP offers the skills of approved plugins | [agents](status/agents.md) |
| 2026-12-22 | MCP gives the images of a page | [agents](status/agents.md) |
| 2026-12-22 | the first MCP search after a restart goes by meaning too | [search](status/search.md) |
| 2026-12-22 | only the changed bundles are read again | [search](status/search.md) |
| 2026-12-22 | a check of bundles without the viewer | [repository](status/repository.md) |
| 2026-12-22 | MCP links to a section | [agents](status/agents.md) |
| 2026-12-22 | a restart keeps a valid index | [search](status/search.md) |
| 2026-12-22 | the long files of `context/` by topic | [repository](status/repository.md) |
| 2026-12-22 | MCP searches with tags without reading every hit | [search](status/search.md) |
| 2026-12-22 | related pages below the text of a page | [search](status/search.md) |
| 2026-12-22 | the search for readers finds more | [search](status/search.md) |
| 2026-12-22 | the settings in five areas, with what needs attention | [application](status/application.md) |
| 2026-12-22 | the status page shows a build of the index | [application](status/application.md) |
| 2026-12-22 | more browsers, a Git source and load tests | [repository](status/repository.md) |
| 2026-12-22 | a broad search with less work | [search](status/search.md) |
| 2026-12-22 | the index is built in the background | [search](status/search.md) |
| 2026-12-22 | a page opens with less work | [reading](status/reading.md) |
| 2026-12-22 | `search` of MCP without a query is faster | [agents](status/agents.md) |
| 2026-12-22 | the backup holds every setting | [operation](status/operation.md) |
| 2026-12-22 | the description of a folder | [library](status/library.md) |
| 2026-12-22 | the tools of MCP give web addresses | [agents](status/agents.md) |
| 2026-12-22 | the descriptions for agents know MCP without a key | [agents](status/agents.md) |
| 2026-12-22 | releases, tested on Windows | [repository](status/repository.md) |
| 2026-12-22 | every feature on the welcome page, `/install.md` | [application](status/application.md) |
| 2026-12-21 | MCP without a key, `OKF_MCP_PUBLIC` | [agents](status/agents.md) |
| 2026-12-21 | bundles visible by default, `OKF_VISIBILITY_STRICT` | [accounts](status/accounts.md) |
| 2026-12-20 | badges and buttons in the layout editor | [look](status/look.md) |
| 2026-12-20 | the reference of the UI components | [documents](status/documents.md) |
| 2026-12-19 | the second layout, Playground | [look](status/look.md) |
| 2026-12-19 | the reviews at the root are deleted | [repository](status/repository.md) |
| 2026-12-19 | bundles stay with the admins until released, no reading history | [accounts](status/accounts.md) |
| 2026-12-19 | a series of five articles | [documents](status/documents.md) |
| 2026-12-19 | a third article, on roles and visibility | [documents](status/documents.md) |
| 2026-12-19 | the documentation as two bundles | [documents](status/documents.md) |
| 2026-12-17 | Dependabot alerts on tar and sharp | [repository](status/repository.md) |
| 2026-12-17 | a new look for the start pages, one shipped variant | [look](status/look.md) |
| 2026-12-16 | folder photo on the start page | [look](status/look.md) |
| 2026-12-16 | no banner in the heads | [look](status/look.md) |
| 2026-12-16 | a slimmer start page of a bundle | [look](status/look.md) |
| 2026-12-16 | the start page of a bundle follows the layout | [look](status/look.md) |
| 2026-12-16 | no bookmarks in the viewer | [reading](status/reading.md) |
| 2026-12-16 | Tide removed | [look](status/look.md) |
| 2026-12-16 | the start page of a bundle | [look](status/look.md) |
| 2026-12-16 | Three layouts for the Viewer | [look](status/look.md) |
| 2026-12-15 | PL07 | [agents](status/agents.md) |
| 2026-12-15 | search results that can be told apart (U3 of the plan) | [search](status/search.md) |
| 2026-12-15 | a guide for publishers | [documents](status/documents.md) |
| 2026-12-15 | the guide for publishers in full, pictures anew | [documents](status/documents.md) |
| 2026-12-15 | Plugin distribution | [agents](status/agents.md) |
| 2026-12-15 | plugins only after approval | [agents](status/agents.md) |
| 2026-12-15 | which bundles guests and users see | [accounts](status/accounts.md) |
| 2026-12-14 | Featuring as a toggle | [look](status/look.md) |
| 2026-12-14 | comments on the fields of a concept | [accounts](status/accounts.md) |
| 2026-12-14 | a comment on the whole concept | [accounts](status/accounts.md) |
| 2026-12-14 | the search answers whole questions over MCP | [agents](status/agents.md) |
| 2026-12-14 | the search of a reader answers whole questions | [search](status/search.md) |
| 2026-12-14 | semantic search over MCP | [search](status/search.md) |
| 2026-12-14 | Reader interface proposal | [reading](status/reading.md) |
| 2026-12-14 | the head of a reading page (U0 and U1 of the plan) | [reading](status/reading.md) |
| 2026-12-14 | no reading mode, bars that leave (U2 of the plan) | [reading](status/reading.md) |
| 2026-12-13 | reading and finding manuals | [reading](status/reading.md) |
| 2026-12-13 | reader drafts and layout preview | [look](status/look.md) |
| 2026-12-13 | private reading tools | [reading](status/reading.md) |
| 2026-12-13 | Tide and section links | [reading](status/reading.md) |
| 2026-12-13 | comments for every account, a layout for oneself | [accounts](status/accounts.md) |
| 2026-12-13 | Panorama | [look](status/look.md) |
| 2026-12-12 | trusted origins and request limits | [accounts](status/accounts.md) |
| 2026-12-12 | a new password twice | [accounts](status/accounts.md) |
| 2026-12-12 | signing up, e-mail and a forgotten password | [accounts](status/accounts.md) |
| 2026-12-12 | fewer and stronger MCP tools | [agents](status/agents.md) |
| 2026-12-12 | the reason of a passkey that was not added | [accounts](status/accounts.md) |
| 2026-12-12 | saving a layout, and the title of the library | [look](status/look.md) |
| 2026-12-11 | types in place of the role | [profile](status/profile.md) |
| 2026-12-11 | the register and the switches | [profile](status/profile.md) |
| 2026-12-11 | hazards | [profile](status/profile.md) |
| 2026-12-11 | the profile as a package | [profile](status/profile.md) |
| 2026-12-11 | the second article and the documentation | [documents](status/documents.md) |
| 2026-12-11 | the handbooks after decision 73 | [documents](status/documents.md) |
| 2026-12-11 | embeds | [profile](status/profile.md) |
| 2026-12-11 | the forms of a safety message | [profile](status/profile.md) |
| 2026-12-11 | the safety messages as in the earlier viewer | [profile](status/profile.md) |
| 2026-12-10 | maps as navigation | [reading](status/reading.md) |
| 2026-12-10 | skills for agents | [repository](status/repository.md) |
| 2026-12-10 | the profile for agents, and its documentation | [profile](status/profile.md) |
| 2026-12-10 | sample folders with faulty bundles | [documents](status/documents.md) |
| 2026-12-10 | fixes after a review of the profile | [profile](status/profile.md) |
| 2026-12-10 | skills and plugins in the profile | [profile](status/profile.md) |
| 2026-12-10 | a public repository | [repository](status/repository.md) |
| 2026-12-10 | findings per bundle | [profile](status/profile.md) |
| 2026-12-10 | German translations of the espresso machines | [documents](status/documents.md) |
| 2026-12-10 | the bundles with the profile in one bundle | [documents](status/documents.md) |
| 2026-12-10 | skills as plugins | [agents](status/agents.md) |
| 2026-12-09 | index and log apart in the graph | [reading](status/reading.md) |
| 2026-12-09 | "Explore" in the header menu | [application](status/application.md) |
| 2026-12-09 | the OKF Viewer and its start configuration | [application](status/application.md) |
| 2026-12-09 | "Read now" on About and Sources | [application](status/application.md) |
| 2026-12-09 | a landing page | [application](status/application.md) |
| 2026-12-09 | a second article, on the profile | [documents](status/documents.md) |
| 2026-12-09 | the profile in the index and on a page | [profile](status/profile.md) |
| 2026-12-09 | writing rules | [repository](status/repository.md) |
| 2026-12-09 | the profile across bundles | [profile](status/profile.md) |
| 2026-12-08 | the layout | [reading](status/reading.md) |
| 2026-12-08 | the comment mode | [accounts](status/accounts.md) |
| 2026-12-08 | the tools of a bundle and the tags of a page | [reading](status/reading.md) |
| 2026-12-07 | suggestions in the search field | [search](status/search.md) |
| 2026-12-07 | style variants | [look](status/look.md) |
| 2026-12-07 | descriptions for agents | [agents](status/agents.md) |
| 2026-12-07 | the status of the instance | [application](status/application.md) |
| 2026-12-07 | the sources of the library in the data directory | [library](status/library.md) |
| 2026-12-07 | the folders in the settings | [library](status/library.md) |
| 2026-12-07 | ratings | [accounts](status/accounts.md) |
| 2026-12-07 | the image for a VPS | [operation](status/operation.md) |
| 2026-12-07 | one application | [application](status/application.md) |
| 2026-12-07 | the name bundle viewer | [application](status/application.md) |
| 2026-12-07 | on a VPS | [operation](status/operation.md) |
| 2026-12-06 | the baseline | [repository](status/repository.md) |
| 2026-12-06 | sources | [library](status/library.md) |
| 2026-12-06 | shared components and style sheet | [look](status/look.md) |
| 2026-12-06 | graph and image viewer | [reading](status/reading.md) |
| 2026-12-06 | the bundle viewer | [application](status/application.md) |
| 2026-12-06 | examples, tags and graphs everywhere | [reading](status/reading.md) |
| 2026-12-06 | accounts, comments and MCP | [accounts](status/accounts.md) |
| 2026-12-06 | accounts on Better Auth | [accounts](status/accounts.md) |
