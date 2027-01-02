# Decisions

What the user decided and what Claude determined, with date. Read before
changing a determination, before asking a question that may already be
decided, or before entering a new decision. This file lists every entry
with its number or letters; the text stands in one file per topic under
`context/decisions/`. "Decision 63" or "determination EC" anywhere in the
repository is looked up here.

- A new decision of the user gets the next number, an own determination
  the next letters. It is written into the file of its topic and gets its
  row here. An own determination goes into the section "unconfirmed" and is
  named to the user; once confirmed, it moves to "confirmed" in both files.
- A number or letters are never given twice and never change, also when an
  entry moves to another file.
- A changed decision stays with its date; the new one gets a number of its
  own.
- `tests/context.test.ts` compares this list with the files.
- Where an entry says that a determination stands "below", it means the
  section of that name; the list says in which file.

## The files

| File | On |
| --- | --- |
| [repository.md](decisions/repository.md) | the packages and their cut, language, names, licence, writing rules, skills of the repository, dependencies, releases, the optimization plan |
| [application.md](decisions/application.md) | the one application, its name and start, addresses, start page of the library, landing page, status page |
| [library.md](decisions/library.md) | sources, folders, the library file and its seed, reading anew |
| [search.md](decisions/search.md) | the index and its build, the search page, suggestions, search by meaning |
| [reading.md](decisions/reading.md) | the reading page, its panel and bars, tags, types, graph, maps as navigation |
| [look.md](decisions/look.md) | style variants, layouts, the start page of a bundle, tiles, the shared components and their style sheet |
| [accounts.md](decisions/accounts.md) | accounts, sign-in, permissions, visibility, comments, ratings |
| [agents.md](decisions/agents.md) | MCP, descriptions for agents, skills as plugins, plugin releases |
| [profile.md](decisions/profile.md) | the Structured Concept Profile, extension types, hazards, embeds, findings |
| [documents.md](decisions/documents.md) | the bundles of `manuals/`, articles, screenshots, example and faulty bundles |
| [operation.md](decisions/operation.md) | the image, a VPS, backup, sync after a push |

## Decided by the user

| Id | Title | File |
| --- | --- | --- |
| 1 | A monorepo for OKF applications | [repository](decisions/repository.md) |
| 2 | A knowledge bundle | [repository](decisions/repository.md) |
| 3 | Language | [repository](decisions/repository.md) |
| 4 | OKF as the standard defines it | [repository](decisions/repository.md) |
| 5 | Sources of bundles, for several applications | [library](decisions/library.md) |
| 6 | Shared UI components with one style sheet; Tailwind may be assumed | [look](decisions/look.md) |
| 7 | The graph and the image viewer for several applications | [reading](decisions/reading.md) |
| 8 | Determination T confirmed | [reading](decisions/reading.md) |
| 9 | Determinations U to X confirmed | [reading](decisions/reading.md) |
| 10 | Determinations A to S confirmed | [repository](decisions/repository.md) |
| 11 | Withdrawn by decision 21 | [application](decisions/application.md) |
| 12 | The application | [application](decisions/application.md) |
| 13 | Examples, tags and graphs in every application | [reading](decisions/reading.md) |
| 14 | Determinations AN to AS confirmed | [reading](decisions/reading.md) |
| 15 | Determinations Y to AM confirmed | [application](decisions/application.md) |
| 16 | Accounts, comments and MCP in every future application | [accounts](decisions/accounts.md) |
| 17 | The user management that is tried and tested, nothing new without good reason | [accounts](decisions/accounts.md) |
| 18 | Determinations BH to BR confirmed | [accounts](decisions/accounts.md) |
| 19 | Style variants with the choice and the editor | [look](decisions/look.md) |
| 20 | Determinations BS to CC confirmed | [search](decisions/search.md) |
| 21 | One application | [application](decisions/application.md) |
| 22 | The application is called bundle viewer | [application](decisions/application.md) |
| 23 | The layout and the type of the reading page are taken over as they are in the application the packages were ported from | [reading](decisions/reading.md) |
| 24 | The menu and the search of the header too | [reading](decisions/reading.md) |
| 25 | The type of a page leads to the concepts of that type | [reading](decisions/reading.md) |
| 26 | The bundle `knowledge/` is shown in the library under Knowledge | [library](decisions/library.md) |
| 27 | The instance loads its bundles from GitHub | [library](decisions/library.md) |
| 28 | Backup and sync after a push, and an entry to all types | [operation](decisions/operation.md) |
| 29 | The comment function as in the application the packages were ported from | [accounts](decisions/accounts.md) |
| 30 | A page that lists all comments | [accounts](decisions/accounts.md) |
| 31 | A filter by bundle and author in that list | [accounts](decisions/accounts.md) |
| 32 | Paging in that list | [accounts](decisions/accounts.md) |
| 33 | Comments in the MCP tools | [agents](decisions/agents.md) |
| 34 | Determination EC confirmed | [agents](decisions/agents.md) |
| 35 | Three bundles in the folder Knowledge | [library](decisions/library.md) |
| 36 | Determination ED confirmed | [library](decisions/library.md) |
| 37 | The boxes of the handbooks in different colours | [look](decisions/look.md) |
| 38 | Determination EE confirmed | [look](decisions/look.md) |
| 39 | The search on folders and bundles | [search](decisions/search.md) |
| 40 | Screenshots in the handbooks | [documents](decisions/documents.md) |
| 41 | Determinations EF and EG confirmed | [documents](decisions/documents.md) |
| 42 | Comments anchored lastingly, no second copy of the backups | [accounts](decisions/accounts.md) |
| 43 | The reading page with a panel on the right | [reading](decisions/reading.md) |
| 44 | Determinations EH to EM confirmed, the view of the panel kept | [reading](decisions/reading.md) |
| 45 | The search page | [search](decisions/search.md) |
| 46 | Determination EN confirmed; comments at the paragraph | [accounts](decisions/accounts.md) |
| 47 | Every open determination confirmed; the start page; an article | [application](decisions/application.md) |
| 48 | The OKF Structured Concept Profile, a first draft | [profile](decisions/profile.md) |
| 49 | The concept id optional, translations two ways, revisions for meaning | [profile](decisions/profile.md) |
| 50 | The concept id is a URN | [profile](decisions/profile.md) |
| 51 | The keys of the profile in one map | [profile](decisions/profile.md) |
| 52 | The map is named `x-okf-scp` | [profile](decisions/profile.md) |
| 53 | A variant of the espresso machine | [documents](decisions/documents.md) |
| 54 | Tools of a bundle and tags of a page | [reading](decisions/reading.md) |
| 55 | "Explore" in the header menu | [application](decisions/application.md) |
| 56 | The application is named OKF Viewer; folders in the start configuration; a quick start with one path | [application](decisions/application.md) |
| 57 | "Read now" where the admin looks for it | [application](decisions/application.md) |
| 58 | The espresso machines with the profile | [documents](decisions/documents.md) |
| 59 | Maps in the profile | [profile](decisions/profile.md) |
| 60 | Relations in the profile | [profile](decisions/profile.md) |
| 61 | `contains` and maps independent | [profile](decisions/profile.md) |
| 62 | The same id in two bundles | [profile](decisions/profile.md) |
| 63 | The packages read the profile | [profile](decisions/profile.md) |
| 64 | Writing rules | [repository](decisions/repository.md) |
| 65 | Skills in the repository | [repository](decisions/repository.md) |
| 66 | Sample folders with faulty bundles | [documents](decisions/documents.md) |
| 67 | A revision that went down is reported once | [profile](decisions/profile.md) |
| 68 | Skills and plugins in the profile | [profile](decisions/profile.md) |
| 69 | Findings per bundle, no type or role "finding" | [profile](decisions/profile.md) |
| 70 | German translations of the espresso machines with the profile | [documents](decisions/documents.md) |
| 71 | The four correct bundles with the profile in one bundle | [documents](decisions/documents.md) |
| 72 | Skills of a bundle as plugins for Claude Code and Codex | [agents](decisions/agents.md) |
| 73 | Three layers: the viewer, its extensions, the profile | [profile](decisions/profile.md) |
| 74 | A series of articles, the documentation after the rebuild | [documents](decisions/documents.md) |
| 75 | Embeds as an extension | [profile](decisions/profile.md) |
| 76 | The forms of a safety message | [profile](decisions/profile.md) |
| 77 | The safety messages follow the earlier viewer fully | [profile](decisions/profile.md) |
| 78 | Trusted origins and request limits after the security audit | [accounts](decisions/accounts.md) |
| 79 | A new password is entered twice | [accounts](decisions/accounts.md) |
| 80 | Signing up with a confirmed address, e-mail and a forgotten password | [accounts](decisions/accounts.md) |
| 81 | Fewer and stronger MCP tools | [agents](decisions/agents.md) |
| 82 | Every account sees every comment, and a layout for oneself | [accounts](decisions/accounts.md) |
| 83 | Comments on the fields of a concept | [accounts](decisions/accounts.md) |
| 84 | Semantic retrieval, built in the slim form | [search](decisions/search.md) |
| 85 | The head of a reading page, reading mode and the quickstart | [reading](decisions/reading.md) |
| 86 | Plugin distribution | [agents](decisions/agents.md) |
| 87 | No relics, plugins only after approval | [agents](decisions/agents.md) |
| 88 | The admin decides which bundles guests and users see | [accounts](decisions/accounts.md) |
| 89 | A start page for each bundle | [look](decisions/look.md) |
| 90 | Layouts for mixed libraries | [look](decisions/look.md) |
| 91 | Tide is removed | [look](decisions/look.md) |
| 92 | No bookmarks in the viewer | [reading](decisions/reading.md) |
| 93 | A slimmer start page of a bundle | [look](decisions/look.md) |
| 94 | No banner in the heads | [look](decisions/look.md) |
| 95 | Folder photo on the cards of the start page | [look](decisions/look.md) |
| 96 | A new look, one layout | [look](decisions/look.md) |
| 97 | Folder tiles show the folder picture, for good | [look](decisions/look.md) |
| 98 | No search field on the start page, the bundle in focus as the head | [look](decisions/look.md) |
| 99 | No block above the contents of a reading page | [reading](decisions/reading.md) |
| 100 | The documentation as two bundles | [documents](decisions/documents.md) |
| 101 | The faulty bundles in `faulty-examples/` | [documents](decisions/documents.md) |
| 102 | A third article and a word of thanks | [documents](decisions/documents.md) |
| 103 | A series of five articles | [documents](decisions/documents.md) |
| 104 | A bundle is the admins' until it is released; no reading history | [accounts](decisions/accounts.md) |
| 105 | A second layout, modern and playful | [look](decisions/look.md) |
| 106 | The espresso machine bundles are reviewed | [documents](decisions/documents.md) |
| 107 | No outside UI component library | [repository](decisions/repository.md) |
| 108 | Bundles are visible by default, strict on request | [accounts](decisions/accounts.md) |
| 109 | MCP reads without a key, on request | [agents](decisions/agents.md) |
| 110 | The page about the viewer lists every feature, and a language model can install it | [application](decisions/application.md) |
| 111 | Releases with tests on Windows | [repository](decisions/repository.md) |
| 112 | MCP answers carry web addresses | [agents](decisions/agents.md) |
| 113 | A folder has an optional description and image in `library.json` | [library](decisions/library.md) |
| 114 | The optimization plan, backup first | [repository](decisions/repository.md) |
| 115 | The rest of the optimization plan | [repository](decisions/repository.md) |
| 116 | The status page shows a build of the index | [application](decisions/application.md) |
| 117 | Related pages stand below the text of a page | [search](decisions/search.md) |
| 118 | What is worth doing of the rest of the plan | [repository](decisions/repository.md) |
| 119 | MCP gives the images of a page | [agents](decisions/agents.md) |
| 120 | Skills over MCP too | [agents](decisions/agents.md) |
| 121 | The client chooses its way to the skills | [agents](decisions/agents.md) |
| 122 | No hidden content in the downloads of the plugins | [agents](decisions/agents.md) |
| 123 | Comments on a section over MCP | [agents](decisions/agents.md) |
| 124 | MCP names the related pages of a page | [agents](decisions/agents.md) |
| 125 | A page with which an agent connects itself | [agents](decisions/agents.md) |
| 126 | A hidden bundle that left the library stays hidden in the plugins | [agents](decisions/agents.md) |
| 127 | The packages stay in this repository, with a tutorial for own applications | [repository](decisions/repository.md) |
| 128 | A skill for building applications | [repository](decisions/repository.md) |
| 129 | Building with an agent in the tutorial | [documents](decisions/documents.md) |
| 130 | Better skills for bundles | [agents](decisions/agents.md) |
| 131 | A third layout, Rhino | [look](decisions/look.md) |
| 132 | The installation asks about the configuration in plain words | [application](decisions/application.md) |
| 133 | A picture behind the sign-in in every layout | [look](decisions/look.md) |
| 134 | An anonymous daily counter | [application](decisions/application.md) |
| 135 | The version on `/status` is the release and links to it | [application](decisions/application.md) |
| 136 | `/status` shows whether RAG is on and its library | [application](decisions/application.md) |
| 137 | More embedding models inside the viewer | [search](decisions/search.md) |
| 138 | Both Compose files show every option | [application](decisions/application.md) |
| 139 | Layouts by a contract | [look](decisions/look.md) |
| 140 | The standard picture of folders belongs to the layout | [look](decisions/look.md) |
| 141 | A bundle on changing the viewer in its code | [documents](decisions/documents.md) |
| 142 | Fonts, a picture for bundles and frames in a layout | [look](decisions/look.md) |
| 143 | A gallery of famous paintings as an example bundle | [documents](decisions/documents.md) |
| 144 | OKF is an interface: every producer can be a source | [library](decisions/library.md) |
| 145 | A JSON file in a vault of Obsidian sets its conversion | [library](decisions/library.md) |
| 146 | The file of a vault sets description, provenance and the `index.md` too | [library](decisions/library.md) |
| 147 | The order of a map comes from its links | [library](decisions/library.md) |
| 148 | A link stays in the map it is read in | [library](decisions/library.md) |
| 149 | A converter for tables in CSV files | [library](decisions/library.md) |
| 150 | An article on OKF as a contract, the new part 3 of the series | [documents](decisions/documents.md) |
| 151 | The example bundles have a repository of their own | [repository](decisions/repository.md) |
| 152 | The converters as services in Docker | [operation](decisions/operation.md) |
| 153 | The guide to knowledge sources serves admins and developers | [documents](decisions/documents.md) |
| 154 | A converter reads one folder and one branch of a repository | [library](decisions/library.md) |
| 155 | The page of the sources is a short list | [library](decisions/library.md) |
| 156 | A fourth layout, Cortex | [look](decisions/look.md) |
| 157 | A map in focus on the start page | [look](decisions/look.md) |
| 158 | A reader for maps | [reading](decisions/reading.md) |
| 159 | The reader shows the text alone | [reading](decisions/reading.md) |
| 160 | Guests and extensions on one page of the settings | [application](decisions/application.md) |
| 161 | The reader shows a hazard once, without a line beside a concept | [reading](decisions/reading.md) |
| 162 | The page of a concept shows a hazard once, too | [reading](decisions/reading.md) |
| 163 | The reader shows no index pages | [reading](decisions/reading.md) |
| 164 | Ratings and related pages can be switched off | [application](decisions/application.md) |
| 165 | The pictures inside an SVG file can be switched off | [application](decisions/application.md) |
| 166 | Page details show the same on the previous and the next page | [reading](decisions/reading.md) |
| 167 | A compact page inspector with three views | [reading](decisions/reading.md) |
| 168 | The reader for maps can be switched off | [application](decisions/application.md) |
| 169 | A small image in a sentence stays in its line | [reading](decisions/reading.md) |
| 170 | The admin sets the height of an icon | [reading](decisions/reading.md) |
| 171 | The documentation as three manuals over the same pages | [documents](decisions/documents.md) |
| 172 | A hazard stands in the text or above it, never both | [reading](decisions/reading.md) |
| 173 | The graphs of a page stand in place of its text | [reading](decisions/reading.md) |
| 174 | A hazard of an embedded page stands before the embedded text | [reading](decisions/reading.md) |
| 175 | A fifth layout, for cookbooks | [look](decisions/look.md) |
| 177 | A layout per folder | [look](decisions/look.md) |
| 178 | A layout per bundle | [look](decisions/look.md) |
| 179 | The documentation for developers as one handbook | [documents](decisions/documents.md) |
| 176 | The head of a page stays while the text scrolls | [reading](decisions/reading.md) |
| 180 | The welcome page introduces the new features | [application](decisions/application.md) |
| 181 | Pages turn like leaves, and the reader unfolds its concepts | [reading](decisions/reading.md) |
| 182 | The page-turning effects have a switch | [reading](decisions/reading.md) |
| 183 | A map as an e-book | [reading](decisions/reading.md) |
| 184 | One vocabulary for the types and tags of all bundles | [profile](decisions/profile.md) |
| 185 | The bundle and the type of a result are links | [profile](decisions/profile.md) |
| 186 | The vocabulary has a tile, and the other names show in the clouds | [profile](decisions/profile.md) |
| 187 | The desktop app shows one bundle | [operation](decisions/operation.md) |
| 188 | A website for the desktop app | [operation](decisions/operation.md) |
| 189 | Rhino is called Hippo | [look](decisions/look.md) |
| 190 | The page rolls away like paper | [reading](decisions/reading.md) |
| 191 | A sixth layout after a picture of an interior magazine | [look](decisions/look.md) |
| 192 | The user management folds like the page of the sources | [accounts](decisions/accounts.md) |
| 193 | A map as a PDF, with left and right pages | [reading](decisions/reading.md) |
| 194 | A check against OKF 0.1 and 0.2 | [application](decisions/application.md) |
| 195 | Checked against the version of the bundle or always against 0.3 | [application](decisions/application.md) |
| 196 | The layout of a PDF is set in the interface | [reading](decisions/reading.md) |
| 197 | The reader also for index pages | [reading](decisions/reading.md) |
| 198 | An article on maps, the new part 4 of the series | [documents](decisions/documents.md) |
| 199 | How complete a bundle is, only from fields of OKF | [application](decisions/application.md) |
| 200 | A slider for the size of the tiles | [look](decisions/look.md) |
| 201 | An entry point with what is new | [documents](decisions/documents.md) |
| 202 | A notice when a source changed after the check | [reading](decisions/reading.md) |
| 203 | Rules as building blocks, in code and as pages | [application](decisions/application.md) |
| 204 | A chapter on rules in the handbook | [documents](decisions/documents.md) |
| 205 | Rules in the desktop app | [operation](decisions/operation.md) |
| 206 | Back and forward in the desktop app | [operation](decisions/operation.md) |
| 207 | Images from the internet with a switch | [application](decisions/application.md) |

## Determined by Claude, confirmed

Confirmed with decision 10 (A to S), 14 (AN to AS), 15 (AC to AM), 18 (BH to
BR), 20 (BS to CC), 34 (EC), 36 (ED), 38 (EE), 41 (EF, EG), 44 (EH to EM),
46 (EN) and 47 (the others). T to X are decisions 8 and 9. Y to AB were
withdrawn by decision 21, AT to BG by decision 17.

| Id | Title | File |
| --- | --- | --- |
| A | The scope `@okfmono` | [repository](decisions/repository.md) |
| B | Three packages, cut along dependencies | [repository](decisions/repository.md) |
| C | Source packages without a build | [repository](decisions/repository.md) |
| D | The index is configured, not tied to an environment | [search](decisions/search.md) |
| E | Labels as sections | [look](decisions/look.md) |
| F | License Apache 2.0 | [repository](decisions/repository.md) |
| G | The lock file is made with npm 11 | [repository](decisions/repository.md) |
| H | A package of its own, `@okfmono/okf-sources` | [library](decisions/library.md) |
| I | The layout is named, not guessed | [library](decisions/library.md) |
| J | The list of sources | [library](decisions/library.md) |
| K | Git as before | [library](decisions/library.md) |
| L | Zip files are local files | [library](decisions/library.md) |
| M | The storage belongs to the package | [library](decisions/library.md) |
| N | Findings of sources | [library](decisions/library.md) |
| O | The style sheet is `@okfmono/okf-react/styles.css` | [look](decisions/look.md) |
| P | The tokens are named `okf` | [look](decisions/look.md) |
| Q | The components take data, not queries | [look](decisions/look.md) |
| R | `pageLink()` and `pageNavigation()` in `@okfmono/okf-index/view` | [search](decisions/search.md) |
| S | `SourceList` names a token variable and says whether it is set | [library](decisions/library.md) |
| AC | The language | [application](decisions/application.md) |
| AD | No path of the server is shown | [application](decisions/application.md) |
| AE | Browser tests with Playwright 1.63.0 and axe | [application](decisions/application.md) |
| AF | Two small changes to packages | [application](decisions/application.md) |
| AG | `apps/bundle-viewer`, package `@okfmono/bundle-viewer` | [application](decisions/application.md) |
| AH | One library file | [library](decisions/library.md) |
| AI | Folders come from the library file | [library](decisions/library.md) |
| AJ | Start page | [application](decisions/application.md) |
| AK | The addresses | [application](decisions/application.md) |
| AL | Images of tiles | [library](decisions/library.md) |
| AM | A change of folders or title needs no new index | [library](decisions/library.md) |
| AN | `examples/` holds five bundles | [documents](decisions/documents.md) |
| AO | "Remove all x- properties" | [documents](decisions/documents.md) |
| AP | Tags come from the front matter | [reading](decisions/reading.md) |
| AQ | The components | [reading](decisions/reading.md) |
| AR | The addresses of tags | [reading](decisions/reading.md) |
| AS | The graph of the bundle viewer | [reading](decisions/reading.md) |
| BH | Better Auth 1.7.26 exactly | [accounts](decisions/accounts.md) |
| BI | The permissions | [accounts](decisions/accounts.md) |
| BJ | The first admin | [accounts](decisions/accounts.md) |
| BK | The environment of the accounts | [accounts](decisions/accounts.md) |
| BL | The database | [accounts](decisions/accounts.md) |
| BM | Accounts | [accounts](decisions/accounts.md) |
| BN | API keys | [accounts](decisions/accounts.md) |
| BO | The MCP endpoint `/mcp` | [accounts](decisions/accounts.md) |
| BP | The addresses | [accounts](decisions/accounts.md) |
| BQ | The split into packages | [accounts](decisions/accounts.md) |
| BR | Comments | [accounts](decisions/accounts.md) |
| BS | The search field with suggestions stays in the header as a field | [search](decisions/search.md) |
| BT | `/api/search` | [search](decisions/search.md) |
| BU | A package of its own, `@okfmono/okf-styles` | [look](decisions/look.md) |
| BV | The tokens of a variant are the tokens `okf` | [look](decisions/look.md) |
| BW | A permission of its own, `styles`, for the admin alone | [look](decisions/look.md) |
| BX | Where it lies | [look](decisions/look.md) |
| BY | Fixed addresses | [look](decisions/look.md) |
| BZ | Texts of the shell | [look](decisions/look.md) |
| CA | Reading widths | [look](decisions/look.md) |
| CB | The font files lie in the package | [look](decisions/look.md) |
| CC | The browser tests of the style variants | [look](decisions/look.md) |
| EC | Comments in the MCP tools | [agents](decisions/agents.md) |
| ED | The three bundles of the folder Knowledge | [library](decisions/library.md) |
| EE | Alerts in the colour of their kind | [look](decisions/look.md) |
| EF | "Search in" | [search](decisions/search.md) |
| EG | The screenshots of the handbooks | [documents](decisions/documents.md) |
| EH | A broken library file and the state of the sources | [library](decisions/library.md) |
| EI | The backup service | [operation](decisions/operation.md) |
| EJ | Comments paged by the database | [accounts](decisions/accounts.md) |
| EK | The lasting identity of a page | [accounts](decisions/accounts.md) |
| EL | A place found again by its excerpt | [accounts](decisions/accounts.md) |
| EM | The panel of a page | [reading](decisions/reading.md) |
| EN | The search page | [search](decisions/search.md) |
| CD | The descriptions for agents | [agents](decisions/agents.md) |
| CE | The variable of the key | [agents](decisions/agents.md) |
| CF | The application keeps the list of its routes | [application](decisions/application.md) |
| CG | The page of the status | [application](decisions/application.md) |
| CH | "Read now" | [application](decisions/application.md) |
| CI | The configuration on `/status` | [application](decisions/application.md) |
| CJ | The version | [application](decisions/application.md) |
| CK | The library lies in the data directory | [library](decisions/library.md) |
| CL | The admin creates and changes only Git sources | [library](decisions/library.md) |
| CM | A new permission `sources` | [library](decisions/library.md) |
| CN | `POST /sync` | [library](decisions/library.md) |
| CO | The status page | [library](decisions/library.md) |
| CP | The id of a new folder comes from its name | [library](decisions/library.md) |
| CQ | A change of the folders keeps faulty entries | [library](decisions/library.md) |
| CR | An uploaded cover image | [library](decisions/library.md) |
| CS | A new permission `folders` | [library](decisions/library.md) |
| CT | Ratings are kept per page | [accounts](decisions/accounts.md) |
| CU | The stars are set through a server action | [accounts](decisions/accounts.md) |
| CV | The average and the count of a page are open to everyone | [accounts](decisions/accounts.md) |
| CW | A rating keeps the title of its page | [accounts](decisions/accounts.md) |
| CX | `/favorites` lists only the own ratings | [accounts](decisions/accounts.md) |
| CY | The image holds the bundle viewer | [operation](decisions/operation.md) |
| CZ | The bundle viewer builds with `output: "standalone"` | [operation](decisions/operation.md) |
| DA | The container listens on port 3000 | [operation](decisions/operation.md) |
| DB | A new instance starts with an empty library | [library](decisions/library.md) |
| DC | The tokens of Git sources come from `docker/sources.env` | [operation](decisions/operation.md) |
| DD | `docker/compose.traefik.yml` brings a Traefik | [operation](decisions/operation.md) |
| DE | The workflow "Image" publishes to the registry of the owner | [operation](decisions/operation.md) |
| DF | `INSTALL.md` lies at the root | [operation](decisions/operation.md) |
| DG | `OKF_BUNDLE` comes before `OKF_LIBRARY` | [library](decisions/library.md) |
| DH | The source of `OKF_BUNDLE` has the id `bundle` | [library](decisions/library.md) |
| DI | The start page opens the bundle only with exactly one bundle and no folder | [application](decisions/application.md) |
| DJ | The browser tests of the bundle viewer cover reading in detail | [application](decisions/application.md) |
| DK | The rename reaches every name of the application | [application](decisions/application.md) |
| DL | The service `data-owner` in `docker/compose.vps.yml` | [operation](decisions/operation.md) |
| DM | What of the layout is taken over | [reading](decisions/reading.md) |
| DN | How the menu and the search are taken over | [reading](decisions/reading.md) |
| DO | The concepts of a type | [reading](decisions/reading.md) |
| DP | How the bundle of the repository comes into the library | [library](decisions/library.md) |
| DQ | The library from GitHub | [library](decisions/library.md) |
| DR | The backup as a service | [operation](decisions/operation.md) |
| DS | The sync after a push | [operation](decisions/operation.md) |
| DT | The entry to all types | [reading](decisions/reading.md) |
| DU | The roles of the comments | [accounts](decisions/accounts.md) |
| DV | The key of a comment | [accounts](decisions/accounts.md) |
| DW | The tables | [accounts](decisions/accounts.md) |
| DX | The routes | [accounts](decisions/accounts.md) |
| DY | The place of the mode | [accounts](decisions/accounts.md) |
| DZ | The list of all comments | [accounts](decisions/accounts.md) |
| EA | The filter by bundle and author | [accounts](decisions/accounts.md) |
| EB | Paging in the list of all comments | [accounts](decisions/accounts.md) |
| EO | Comments at their place | [accounts](decisions/accounts.md) |

## Determined by Claude, unconfirmed

| Id | Title | File |
| --- | --- | --- |
| MF | How the website of the desktop app is built and served | [operation](decisions/operation.md) |
| MH | How the desktop app works | [operation](decisions/operation.md) |
| MI | Installing the desktop app without a Developer ID | [operation](decisions/operation.md) |
| EP | The start page | [application](decisions/application.md) |
| EQ | The article | [documents](decisions/documents.md) |
| ER | The keys of the profile | [profile](decisions/profile.md) |
| ES | The draft as a bundle | [profile](decisions/profile.md) |
| ET | Parallel bundles related by a bundle id | [profile](decisions/profile.md) |
| EU | The form of the URN | [profile](decisions/profile.md) |
| EV | The map `x-scp` | [profile](decisions/profile.md) |
| EW | The Fina S2 | [documents](decisions/documents.md) |
| EX | The look of the bar and the tags | [reading](decisions/reading.md) |
| EY | Index and log apart in the graph, without "Apply" | [reading](decisions/reading.md) |
| EZ | The form of "Explore" | [application](decisions/application.md) |
| FA | What the name OKF Viewer reaches | [application](decisions/application.md) |
| FB | Folders as an outline | [library](decisions/library.md) |
| FC | One path for the quick start | [library](decisions/library.md) |
| FD | The copies with the profile | [documents](decisions/documents.md) |
| FE | How a map is marked and built | [profile](decisions/profile.md) |
| FF | The landing page | [application](decisions/application.md) |
| FG | The intro after blitztext.de | [application](decisions/application.md) |
| FH | The vocabulary of relations | [profile](decisions/profile.md) |
| FI | `contains` and maps are independent | [profile](decisions/profile.md) |
| FJ | The espresso machines follow decision 62 | [documents](decisions/documents.md) |
| FK | Reading the profile | [profile](decisions/profile.md) |
| FL | The profile in the index and on a page | [profile](decisions/profile.md) |
| FM | The scope of the writing rules | [repository](decisions/repository.md) |
| FN | The profile across bundles | [profile](decisions/profile.md) |
| FO | Maps as navigation | [reading](decisions/reading.md) |
| FP | Where the skills lie | [repository](decisions/repository.md) |
| FQ | The profile for agents and in the documentation | [profile](decisions/profile.md) |
| FR | The faulty sample bundles | [documents](decisions/documents.md) |
| FS | Fixes after the review of the profile | [profile](decisions/profile.md) |
| FT | Skills and plugins | [profile](decisions/profile.md) |
| FU | The page of findings | [profile](decisions/profile.md) |
| FV | The form of the German translations | [documents](decisions/documents.md) |
| FW | The form of the combined bundle | [documents](decisions/documents.md) |
| FX | The plugins of the viewer | [agents](decisions/agents.md) |
| FY | Types in place of `role` | [profile](decisions/profile.md) |
| FZ | The register and the switches | [profile](decisions/profile.md) |
| GA | Hazards | [profile](decisions/profile.md) |
| GB | The profile as a package | [profile](decisions/profile.md) |
| GC | The second part and the documentation | [documents](decisions/documents.md) |
| GD | Embeds | [profile](decisions/profile.md) |
| GE | The forms of a safety message | [profile](decisions/profile.md) |
| GF | The safety messages as in the earlier viewer | [profile](decisions/profile.md) |
| GG | Trusted origins and request limits | [accounts](decisions/accounts.md) |
| GH | Signing up and e-mail | [accounts](decisions/accounts.md) |
| GI | The MCP tools after decision 81 | [agents](decisions/agents.md) |
| GJ | The reason of a passkey that was not added | [accounts](decisions/accounts.md) |
| GK | Saving a layout and the title of the library | [library](decisions/library.md) |
| GL | Source names and the reading bar | [reading](decisions/reading.md) |
| GM | Reader drafts and layout publication | [look](decisions/look.md) |
| GN | Private reading tools | [reading](decisions/reading.md) |
| GO | Tide and section links | [reading](decisions/reading.md) |
| GP | Comments for every account and the own layout | [accounts](decisions/accounts.md) |
| GQ | One featured bundle | [look](decisions/look.md) |
| GR | Featuring from the reading page is a toggle | [look](decisions/look.md) |
| GS | The places of the panel "Concept" | [accounts](decisions/accounts.md) |
| GT | A comment on the whole concept | [accounts](decisions/accounts.md) |
| GU | The search answers whole questions over MCP | [agents](decisions/agents.md) |
| GV | One mode for every page of a result | [search](decisions/search.md) |
| GW | Embeddings in the server process, without a worker | [search](decisions/search.md) |
| GX | Transformers.js 3.8.1, pinned | [search](decisions/search.md) |
| GY | No cutoff for the semantic ranking | [search](decisions/search.md) |
| GZ | The package imports no other package | [search](decisions/search.md) |
| HA | The one row of actions of a reading page | [reading](decisions/reading.md) |
| HB | Without reading mode, with bars that leave | [reading](decisions/reading.md) |
| HC | A hit leads with its title | [search](decisions/search.md) |
| HD | Plugin distribution from a shared URL | [agents](decisions/agents.md) |
| HE | Local plugin preview | [agents](decisions/agents.md) |
| HF | Prepare releases separately | [agents](decisions/agents.md) |
| HG | Store plugin archives in SQLite | [agents](decisions/agents.md) |
| HH | Preserve plugin file addresses through a rewrite | [agents](decisions/agents.md) |
| HI | Share the current approval and install a pinned copy | [agents](decisions/agents.md) |
| HJ | Rehearse initial publication in memory | [agents](decisions/agents.md) |
| HK | A guide for publishers as a bundle of its own | [documents](decisions/documents.md) |
| HL | Declare live access per skill | [agents](decisions/agents.md) |
| HM | Blocking one version of a plugin | [agents](decisions/agents.md) |
| HN | Releases without the old export | [agents](decisions/agents.md) |
| HO | Three levels of visibility per bundle | [accounts](decisions/accounts.md) |
| HP | The start page of a bundle | [look](decisions/look.md) |
| HQ | Three Fina layouts | [look](decisions/look.md) |
| HR | Library illustrations | [look](decisions/look.md) |
| HS | The design of the start page of a bundle | [look](decisions/look.md) |
| HT | Stored bookmarks stay | [reading](decisions/reading.md) |
| HU | The start page of a bundle follows the layout | [look](decisions/look.md) |
| HV | The parts of the slimmer start page of a bundle | [look](decisions/look.md) |
| HW | Icons in the look of each layout | [look](decisions/look.md) |
| HX | What the new look consists of | [look](decisions/look.md) |
| HY | Overrides for `tar` and `sharp` | [repository](decisions/repository.md) |
| HZ | What of `knowledge/` survives | [documents](decisions/documents.md) |
| IA | The documentation keeps the facts of the manual | [documents](decisions/documents.md) |
| IB | The shape of the series | [documents](decisions/documents.md) |
| IC | Releasing the bundles of an earlier installation | [accounts](decisions/accounts.md) |
| ID | Playground as a shipped style variant | [look](decisions/look.md) |
| IE | The actor and time of the review of the espresso bundles | [documents](decisions/documents.md) |
| IF | The UI components as a bundle of their own | [look](decisions/look.md) |
| IG | Pictures of every component | [documents](decisions/documents.md) |
| IH | Badges and buttons in the layout editor | [look](decisions/look.md) |
| II | The default level and `OKF_VISIBILITY_STRICT` | [accounts](decisions/accounts.md) |
| IJ | MCP without a key | [agents](decisions/agents.md) |
| IK | `/install.md` and `OKF_EXTENSIONS` | [application](decisions/application.md) |
| IL | How a release is made | [repository](decisions/repository.md) |
| IM | The field `url` of MCP | [agents](decisions/agents.md) |
| IN | The description of a folder in the settings | [library](decisions/library.md) |
| IO | Every setting in the backup | [operation](decisions/operation.md) |
| IP | What a page reads, once per request | [search](decisions/search.md) |
| IQ | The index in a worker thread, readers keep the last version | [search](decisions/search.md) |
| IY | The settings in five areas | [application](decisions/application.md) |
| IZ | What needs attention, and the note of the backup | [application](decisions/application.md) |
| IR | The search reads a match without its text | [search](decisions/search.md) |
| IT | The long tests run at a release | [repository](decisions/repository.md) |
| IW | The search corrects a word that stands on no page | [search](decisions/search.md) |
| IX | Pages close in meaning for readers | [search](decisions/search.md) |
| JB | Tags are a filter of the search | [search](decisions/search.md) |
| JC | Related pages below the text | [search](decisions/search.md) |
| JF | A new index takes over the bundles that did not change | [search](decisions/search.md) |
| JD | Links to a section in MCP | [agents](decisions/agents.md) |
| JG | The tool `read_image` | [agents](decisions/agents.md) |
| JH | Which skills MCP serves | [agents](decisions/agents.md) |
| JI | The tool `read_skill` | [agents](decisions/agents.md) |
| JJ | A plugin follows every bundle its files come from | [agents](decisions/agents.md) |
| JK | How MCP comments on a section | [agents](decisions/agents.md) |
| JL | `related` in `read_page` | [agents](decisions/agents.md) |
| JM | `/connect.md` | [agents](decisions/agents.md) |
| JN | A release keeps the directories of its bundles | [agents](decisions/agents.md) |
| JO | How the tutorial is laid out | [documents](decisions/documents.md) |
| JP | How the wiki of the tutorial writes | [documents](decisions/documents.md) |
| JQ | The reference of the packages of the tutorial | [documents](decisions/documents.md) |
| JR | The skill `okf-app-building` | [repository](decisions/repository.md) |
| JS | Steps 6 and 7 of the tutorial | [documents](decisions/documents.md) |
| JT | The skills for bundles | [agents](decisions/agents.md) |
| JU | Rhino as a shipped style variant | [look](decisions/look.md) |
| JV | The tile of the plugin releases | [agents](decisions/agents.md) |
| JW | The questions of `/install.md` and other devices | [application](decisions/application.md) |
| JX | The stage of the sign-in | [look](decisions/look.md) |
| JY | How the daily counter counts | [application](decisions/application.md) |
| JZ | Where the version comes from | [application](decisions/application.md) |
| KA | The Compose file for one's own computer | [application](decisions/application.md) |
| KB | The rows of the semantic search on `/status` | [application](decisions/application.md) |
| KC | Which embedding models ship | [search](decisions/search.md) |
| KD | How the Compose files show the options | [application](decisions/application.md) |
| KE | The contract of a layout | [look](decisions/look.md) |
| KF | The pictures of the layouts on the pages | [look](decisions/look.md) |
| KG | Layouts of the application as shipped variants | [look](decisions/look.md) |
| KH | How a new layout is made | [look](decisions/look.md) |
| KI | How the bundle on changing the viewer is laid out | [documents](decisions/documents.md) |
| KJ | How a layout brings fonts, a picture for bundles and a frame | [look](decisions/look.md) |
| KK | What the gallery shows and where it lies | [documents](decisions/documents.md) |
| KL | The contract of a kind of source | [library](decisions/library.md) |
| KM | The web service as a source | [library](decisions/library.md) |
| KN | The framework for converters | [library](decisions/library.md) |
| KO | How the contents keep the current page in view | [reading](decisions/reading.md) |
| KP | How a vault of Obsidian becomes a bundle | [library](decisions/library.md) |
| KQ | How the guide to sources of one's own is laid out | [documents](decisions/documents.md) |
| KR | How the file of a vault is read | [library](decisions/library.md) |
| KS | An `index.md` of a vault, and its provenance | [library](decisions/library.md) |
| KT | Which links of a map count | [library](decisions/library.md) |
| KU | Which links stay in a map | [library](decisions/library.md) |
| KV | How a table becomes a bundle | [library](decisions/library.md) |
| KW | How the article on OKF as a contract is laid out | [documents](decisions/documents.md) |
| KX | Which example bundles stay here | [repository](decisions/repository.md) |
| KY | How the converters run in Docker | [operation](decisions/operation.md) |
| KZ | How the guide serves admins and developers | [documents](decisions/documents.md) |
| LA | How a folder of a repository becomes the source of a converter | [library](decisions/library.md) |
| LB | How the page of the sources is laid out | [library](decisions/library.md) |
| LC | The standard pictures of Rhino | [look](decisions/look.md) |
| LD | How Cortex is laid out | [look](decisions/look.md) |
| LE | How a map stands in focus | [look](decisions/look.md) |
| LF | How the reader of a map works | [reading](decisions/reading.md) |
| LG | How the page Viewer Configuration is laid out | [application](decisions/application.md) |
| LH | Where a hazard stands in the reader | [reading](decisions/reading.md) |
| LI | What becomes of an index page in the reader | [reading](decisions/reading.md) |
| LJ | How ratings and related pages are switched | [application](decisions/application.md) |
| LK | How the pictures inside an SVG file are switched | [application](decisions/application.md) |
| LL | What Page details keep from page to page | [reading](decisions/reading.md) |
| LM | How the reader for maps is switched | [application](decisions/application.md) |
| LN | How the three manuals of the documentation are laid out | [documents](decisions/documents.md) |
| LO | Which images are icons | [reading](decisions/reading.md) |
| LP | What counts as a hazard in the text | [reading](decisions/reading.md) |
| LQ | How a graph stands in place of the text | [reading](decisions/reading.md) |
| LR | Which hazards an embedded text brings along | [reading](decisions/reading.md) |
| LS | How Cookbook is laid out | [look](decisions/look.md) |
| LU | How a folder and a bundle have a layout | [look](decisions/look.md) |
| LV | How the handbook for developers is laid out | [documents](decisions/documents.md) |
| LW | How often a graph tries to draw | [reading](decisions/reading.md) |
| LT | When the head of a page is a line | [reading](decisions/reading.md) |
| LX | Which new features have a chapter on the welcome page | [application](decisions/application.md) |
| LY | When a page turns and a concept unfolds | [reading](decisions/reading.md) |
| LZ | How a map becomes an e-book | [reading](decisions/reading.md) |
| MB | How definitions of types and tags are written and which one counts | [profile](decisions/profile.md) |
| MC | Where the tile of the vocabulary and the other names stand | [profile](decisions/profile.md) |
| MD | When the converter for Obsidian doubts a review | [library](decisions/library.md) |
| ME | The last change of a row in the examples of tables | [library](decisions/library.md) |
| MK | How the user management is laid out | [accounts](decisions/accounts.md) |
| MG | The old name of a renamed layout keeps working | [look](decisions/look.md) |
| MJ | How Terracotta is laid out | [look](decisions/look.md) |
| ML | How a map is laid out for a PDF | [reading](decisions/reading.md) |
| MM | How a bundle is held against OKF 0.1 and 0.2 | [application](decisions/application.md) |
| MN | What the check against the declared version changes | [application](decisions/application.md) |
| MO | Where the layout of a PDF is set and which choice counts | [reading](decisions/reading.md) |
| MP | How an index becomes a map for the reader | [reading](decisions/reading.md) |
| MQ | How the article on maps is laid out | [documents](decisions/documents.md) |
| MR | How the completeness of a bundle is counted | [application](decisions/application.md) |
| MS | How the size of the tiles is chosen | [look](decisions/look.md) |
| MT | How the entry point is laid out | [documents](decisions/documents.md) |
| MU | When a source counts as changed after the check | [reading](decisions/reading.md) |
| MV | How the register of the rules is cut | [application](decisions/application.md) |
| MW | Why the checks stand apart from the rules | [application](decisions/application.md) |
| MX | How a rule page is read and what it finds | [profile](decisions/profile.md) |
| MY | How shared rules count | [profile](decisions/profile.md) |
| MZ | Where rules are described | [documents](decisions/documents.md) |
| NC | How the desktop app goes back and forward | [operation](decisions/operation.md) |
| NB | The desktop app carries the version of the release | [operation](decisions/operation.md) |
| NA | How the desktop app loads a rule bundle | [operation](decisions/operation.md) |
| ND | How images from other servers are loaded | [application](decisions/application.md) |
| NE | How a link to an image opens | [reading](decisions/reading.md) |
| MA | Where the focus goes when a link leads into the reader | [reading](decisions/reading.md) |
| JE | The check of a bundle without the viewer | [repository](decisions/repository.md) |
| IU | The long files of `context/` by topic | [repository](decisions/repository.md) |
| JA | The index of the run before stays in use after a restart | [search](decisions/search.md) |
