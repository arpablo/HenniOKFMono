---
type: Application
title: OKF Viewer
description: The OKF Viewer, the web application @okfmono/bundle-viewer, which shows several OKF bundles from the sources of its library in the data directory, seeded from a library file and changed by the admin, sorted into folders - the library file, the sources and folders in the settings, routes, folders and their images, how it keeps the index current, and its tests.
tags: [app, nextjs, library, folders, sources, configuration, welcome, playwright]
generated: { by: claude-code/2.1.347, at: "2026-12-16T18:00:00Z" }
---

# What it is for

The **OKF Viewer**, `apps/bundle-viewer` (`@okfmono/bundle-viewer`), is a Next.js application
that shows the OKF bundles of its sources, one or many. Which bundles it shows is configured
in its library, `library.json` in the data directory, seeded from a
library file on the first start: a list of sources (directories, zip files, Git
repositories, each with one bundle or several) and, optionally, folders
that sort the bundles. Readers see a start page with a search field and folders and bundles as
cards, every page of every bundle with trust and lifecycle, a search over
all bundles or the bundles of a folder, a tag cloud over all bundles, one
bundle or a folder, the graph of each bundle and the local graph of each
page, an image viewer, and a page about the library.
It never changes a bundle, needs no account and writes only into its own
data directory.

With `OKF_BUNDLE` it shows one path: a bundle, which the start page normally opens
at once, a directory of bundles or a zip file; the library is seeded with
that one source. `npm run viewer -- <path>` in the root of the repository
(`scripts/viewer.mjs`) sets `OKF_BUNDLE` or `OKF_LIBRARY` from one path and
starts the development server. It uses every package of the repository.

# The frame and the reading view

The frame is 75rem wide with a margin of 1.5rem. The header stands at the
top while the page scrolls, translucent over it: on the left the mark and
the name, on the right the magnifier, the menu and the languages as
"EN | DE". The magnifier opens the search below the header, with "Search
in", the choice of folders and bundles (`ScopePicker`): on a page of a
bundle that bundle is chosen at first, on the page of a folder that
folder, elsewhere none, which searches every bundle. The layout hands the
folders and bundles of the library to `HeaderSearch`. The menu (`HeaderMenu`) holds "Explore", a button that opens Graph, Tags and Types with their icons as a small list (on a phone they stand under the word "Explore"), Favorites for a user
and the admin, the info sign to the welcome page ("Introduction"), the gear to
`/settings` for the admin, and "Sign in" or the name of the account,
which leads to `/account`; on a phone it stands behind a button. The
footer names the application and its text in a small monospaced line,
with the way to `/about` ("About this viewer") and, for the admin, to `/status`.

# The welcome page

`/welcome` is the landing page of the application, open to everyone and
the same for every visitor: only fixed texts (`welcome` in the label
sets) and images under `public/`, no bundle, account or number of the
library. It names the application by `app.title`, not by the title of the
library. Its parts: the stage, on a fine grid with a wash of the accent
colour: a pill to https://okf.md, "Read it. Find it. Trust it." with the
last line running from the accent into a lighter shade, the lead, the
buttons "To the app", "Take the tour" and "For AI agents" (`/agents.md`),
a line of facts and three figures (3 roles, 3 style variants, 0 changes,
`FIGURES`); beside it a demonstration, a small window with a page of the
espresso machine, its front matter and the trust tier the viewer reads from
it, switched by three pills (`TIERS`, radio buttons that work without
JavaScript; `test/welcome.test.ts` checks that each example gives its
tier). Then a running band of
terms; "Where do you start?", a choice of reader, admin and AI agent as
radio buttons, each with three tasks and a link to where it begins (`/`,
`/settings`, `/agents.md`); six chapters as cards that pile up on a
large window (reading, trust, finding, sources, agents, layout, `CHAPTERS`
of `src/lib/welcome.ts`); the end with "To the app" and
"About this viewer". Colours, fonts and corners come from the tokens of
the style variant that applies (`src/app/welcome/welcome.css`). The
motion (`WelcomeMotion` in `src/components/welcome-motion.tsx`) stops with
`prefers-reduced-motion`, and without JavaScript everything is visible.

**The first visit.** `src/proxy.ts` leads a browser that opens `/` as
its first page of the instance to `/welcome` once (307). The answer to
the first page request of a browser, whatever the page, sets the cookie
`okf-welcome` (`seen`, `HttpOnly`, `SameSite=Lax`, `Secure` under https or
behind a proxy that says so, 400 days); a link to another page is not
interrupted. Requests that are no pages (an API call, a file of
`public/`, MCP, a request with an `Authorization` header) pass untouched.
The proxy rewrites the file addresses `/plugins/<file>` to
`/api/plugin-files/<file>`, since `/plugins/<id>` is a page.
The handler checks access even on a direct request.

A page of a bundle stands in `ReadingLayout` of
[@okfmono/okf-react](../packages/okf-react.md): on wide screens the
contents in a column on the left, below the bar of the bundle: its title
with a house, which leads to the start page of the bundle, and the
choice of maps. The breadcrumb of a page starts with the library and the
folders the bundle stands in. The column folds to a strip, and the
browser keeps that under `okf-bundle-viewer:toc-collapsed`. A section of
the contents is open only where the current page stands. On narrow
screens a reading bar below the header names the bundle and the chapter of
the page, "Page n of m" from 640px on, and the buttons "Contents" and "About the page", which open
the contents as a drawer from the left and the panel of the page from the
right. The page itself is 46rem wide: the breadcrumb (only from 1024px on,
below that the bar names the place), whose first link and the name of
the bundle in the reading bar lead to the start page of the bundle, on
the root page too, the title, one row of chips with the
type of the page first and then the tags of a concept, each leading to its
pages (`PageTags`), a short rule in the accent, the description, one row
with every action of the page, the notice of staleness, the banner of a
deprecated page with its replacement, the body, and previous and next.
The row of actions (`okf-page-head__actions`) holds the badges of trust,
the comment on the whole page, "Page
details" from 1024px on, and on a page with embeds the choice
between resolved and source. `Tools` of `src/components/tools.tsx` records
the reading history of an account and takes the buttons as children. The
viewer keeps no bookmarks (decision 92).
The comment shows the word "Comment" and below 640px its icon alone. "Page
n of m" under previous and next is hidden from 640px to 1024px, where the
bar shows it. Decision 85, determination HA. There is no reading mode:
folding the contents is what a desktop has, and below 1024px the header
and the reading bar leave upwards while the reader scrolls down and
return when he scrolls up, when the keyboard reaches one of them, and
while a menu of the header or the drawer is open (`ReadingLayout` sets
`data-okf-bars-away` on the root element, and `globals.css` moves the
header by it). A section link lands below the header and the bar.
Determination HB.

**The start page of a bundle.** `/bundles/<slug>` is the start page of
the bundle (`src/components/bundle-home.tsx`), and its root `index.md`
is read under `/bundles/<slug>/read`, or the first page of the outline
when there is none. Above it stands the path from the library through
the first folder way of the bundle ("Library › Machines › Lamps › Lamp
Manual", each folder with `FolderIcon`), with "Also in" for further
folders, and for the admin only the button that features the bundle
(`FeatureToggle`). The head shows no picture. It holds the title, the
description, the button "Start reading", "Continue" with the last page
the account read in the bundle, and the search field of the library
start page (`/search?bundle=<slug>`). Below it stands the summary line
of the library start page (`library-index`): the numbers of pages,
concepts and maps, the conformance with a link to the findings, and the
links to graph, tags, types, findings, and hazards and plugins where
they exist. Then "Contents": a card with up to ten numbered chapters of
the outline, and a card for each map with its description and number of
pages, which opens the first page of the map with `?map=`. Last, in a
row, the open comments for whoever may read them with a link to
`/comments?bundle=<slug>`, and the approved plugins. The visibility, the
folders, the sources and the approval of plugins stay in the settings.
The page uses the classes `collection` and `library-<layout>` of the
start page of the library, so that its search and summary look alike in
every layout. Neither start page has a banner: the head of the library
and the head of a bundle stand on the page without artwork or a coloured
panel, in every layout. In the layouts Prism, Carbon and Salvia the
start page of a bundle takes up the cards and shapes of the start page
of the library (`src/app/bundle-home.css`, chosen by
`collectionLayout()` of `src/lib/layout.ts`): Prism white cards with a
shadow, Carbon the contents as a numbered directory, Salvia round
buttons and patterned cards. The symbols of folders and bundles on the
cards are two toned, and the summary lines show the icon of each view
(graph, tags, types, findings, hazards, plugins). `src/app/icons.css`
gives both a tile of the layout that applies, read from `data-style`:
OKF a soft blue tile with a fine edge, Standard a round light tile,
Elegant a black square, Prism a violet and blue glass tile, Carbon a
dark tile glowing in cyan, Salvia a round mint tile. Decisions 89, 93
and 94, determinations HP, HS, HU, HV and HW.

**Maps.** A bundle with maps, concepts of the type `OKF-Map`, shows
"Contents by" in the bar of the bundle, with "Folders" and each map
(`bundleMaps()` of `@okfmono/okf-index/maps`). It needs no profile. A map chosen stands in the address as `?map=<route of
the map>`. The contents, the breadcrumb, previous and next and "Page n of
m" then follow the map (`mapTree()`), and their links keep the choice. A
link in the body leads back to the folders. A map leads to the page shown
where it holds it, else to its own page.

The panel of the page (`PagePanel` of
[@okfmono/okf-react](../packages/okf-react.md), handed to `ReadingLayout`
as `panel`) holds two views. "Details": the head line (type, resource,
tags, last changed), on a concept under the Structured Concept Profile
the panel "Concept" (`ConceptPanel`), the sources, the provenance, the contract card,
"Linked from" and all front matter. "Graph": the local graph of the page
(`LocalGraph` with `embedded`) and a link to the graph of the bundle. It
opens on "Details" at first and keeps the chosen view from page to page,
so that a link followed in the graph shows the graph of the next page;
from 90rem on it
can be pinned as a column, and the view widens by that column
(`max-w-[97.5rem]`), so that the text keeps its width. The details stay in
the document while the panel is closed: a footnote to a source or the
tier badge opens the panel at its target.

# Configuration

The variables of the environment, read by `src/lib/config.ts` and `@okfmono/okf-next`:

| Variable | Meaning |
| --- | --- |
| `OKF_LIBRARY` | the path of the library file that seeds `library.json` in the data directory on the first start; relative paths count from the working directory of the server. Required while that copy does not exist; afterwards a change of the file has no effect. |
| `OKF_BUNDLE` | the short way to one path: it seeds `library.json` with this one source (id `bundle`), in place of `OKF_LIBRARY`. A zip file is one bundle; a directory is one bundle when it has an `index.md` at its top or no subdirectory holds a Markdown file at its top, else a collection (`oneBundleLibrary()` of `src/lib/store.ts`). A library of one bundle without folders opens that bundle on `/` unless Prism, Carbon, Salvia or a featured bundle calls for the overview. |
| `OKF_DATA` | the directory of the library (`library.json`), of the index (`index.sqlite`) and of fetched and unpacked sources (`storage/`) and of the accounts (`users/`) and the style variants (`styles/`); `.data` by default. It belongs to the application alone. |
| `OKF_REFRESH_SECONDS` | how often a request looks whether the library or a source changed; 60 by default, at least 5 |
| `OKF_SETUP_TOKEN` | the token that creates the first admin on the page to sign in while there is no account; afterwards it may be removed |
| `OKF_URL` | the main address, such as `https://<subdomain>.<domain>`; passkeys are bound to its host. Without it the address of the development server applies |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; without it one is generated in `users/secret` |
| `OKF_TRUSTED_ORIGINS` | further origins from which a browser may sign in, separated by commas. Without it only the origin of `OKF_URL` is trusted. Without `OKF_URL` that is `http://localhost:3382`, and every port of `localhost`, `127.0.0.1` and `[::1]` is trusted then, so a local clone needs no setting |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_SIGN_UP`, `OKF_SMTP_HOST`, `OKF_SMTP_PORT`, `OKF_SMTP_USER`, `OKF_SMTP_PASSWORD`, `OKF_MAIL_FROM`, `OKF_MAIL_NOTIFY`, `OKF_CAPTCHA`, `OKF_CAPTCHA_SITE_KEY`, `OKF_CAPTCHA_SECRET` | signing up, the mail server and the captcha of [@okfmono/okf-next](../packages/okf-next.md). Without a mail server nobody signs up and there is no forgotten password. The e-mails take the language of the cookie of the viewer, else of the browser |
| `OKF_ACCOUNT_SIGN_IN_LIMIT`, `OKF_MCP_LIMIT`, `OKF_COMMENT_LIMIT`, `OKF_SYNC_LIMIT`, `OKF_UPLOAD_LIMIT` | the request limits per minute, 5 per user name, 120 per agent account, 20 per account, 5 per instance and 10 per account by default. The cover image of a folder counts as an upload |
| `OKF_EMBEDDING_MODEL` | the model profile of the semantic search, such as `multilingual-e5-small`; unset, the semantic search is off and nothing of it is loaded. There is no switch in the interface |
| `OKF_EMBEDDING_DOWNLOAD` | `false` forbids fetching the files of the model; they then lie in `models/<profile>/` of the data directory. Fetched at the first start by default |
| `OKF_SYNC_TOKEN` | the instance token with which a script reads the sources anew at `POST /sync`, as bearer token; without it only a signed-in admin can |
| `OKF_COMMIT`, `OKF_BUILT_AT` | the commit and the time of the build, shown on `/status`; set by whoever builds the application |
| `OKF_STYLE` | the style variant that applies while the admin has chosen none: `okf`, `standard`, `elegant` or the identifier of a custom one; `okf` by default |

The token of a Git source stands in its own variable, named in the source
as `tokenVariable` and starting with `OKF_SOURCE_`; it is never written
into the library file, and the page about the library says only whether it
is set.

```bash
npm run viewer -- <bundle | directory of bundles | zip | library.json>
OKF_LIBRARY=<path-to-library.json> npm run dev --workspace=apps/bundle-viewer
# http://localhost:3382
```

`npm run viewer` resolves the path against the directory it was called
in (`INIT_CWD`), takes a `*.json` file as `OKF_LIBRARY` and anything else
as `OKF_BUNDLE`, removes the other variable, makes and prints an
`OKF_SETUP_TOKEN` when none is set, and runs `next dev` on port 3382 or
`PORT`. Without a path it starts `examples/library.json`.

Without `OKF_LIBRARY` and without `library.json` in the data directory
every page says that no library is configured and names the variable.

# The library file

A JSON object, read by `src/lib/library-file.ts`:

```json
{
  "title": "Workshop Library",
  "sources": [
    { "id": "handbooks", "kind": "directory", "directory": "bundles", "layout": "collection" },
    { "id": "lamp", "kind": "zip", "file": "lamp.zip" },
    { "id": "docs", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
      "layout": "bundle", "tokenVariable": "OKF_SOURCE_DOCS" }
  ],
  "folders": [
    { "id": "machines", "name": "Machines", "image": "covers/machines.webp" },
    { "id": "lamps", "name": "Lamps", "parent": "machines", "bundles": ["lamp"] }
  ]
}
```

- `title` names the library in the header and on the start page;
  "OKF Viewer" (`app.title`) without it.
- `sources` is the list of sources as `parseSourceList()` of
  [@okfmono/okf-sources](../packages/okf-sources.md) reads it, with the
  same fields and limits (see [Sources](../concepts/sources.md)). A
  relative `directory` or `file` counts from the folder of the library
  file. The slug of a bundle comes from the name of its directory.
- `folders` is optional. A folder has an `id` (a slug, its address), a
  `name` (1 to 60 characters), optionally a `parent` (the id of another
  folder), a `description` (one line of up to 240 characters), an `image`
  (a JPEG, PNG or WebP file, relative to the library file) and `bundles`
  (slugs). At most three levels and 200 folders; names
  are unique among siblings, regardless of case.
- The folders may also be written as an outline: a folder holds its
  subfolders in `folders`, which gives them their `parent`, and may leave
  out its `id`, which then comes from its name as on `/settings/folders`
  (a slug of at most 36 characters, `-2`, `-3` … when taken; ids written
  anywhere in the list count as taken). `outlineFolders()` of
  `src/lib/folders.ts` makes the flat list from it before
  `checkFolders()`; a `folders` that is not a list is named as a fault,
  and a subfolder of a folder without an id is left out.

```json
"folders": [
  { "name": "Machines", "image": "covers/machines.webp",
    "folders": [{ "name": "Lamps", "bundles": ["lamp"] }] }
]
```

**The copy in the data directory.** On the first reading, when
`library.json` is missing in `OKF_DATA`, `src/lib/store.ts` copies the
library file there, writes the folders of an outline as the flat list,
and makes the relative paths of `directory`, `file` and `image` absolute
against the folder of the library file, so that they keep pointing at the
same place; faulty entries are copied as they are. It notes the seed,
`{ "kind": "library" | "bundle", "path": … }`, in `library-seed.json`.
When a later start names another seed (another kind or path), the copy
is moved to `library.previous.json` and seeded anew; a copy without that
note, from before it existed, is never replaced, and neither is one whose
seed only changed its content.
From then on the application reads only the copy; relative paths in it
count from the data directory. The admin changes the sources of the copy
on `/settings/sources` and its folders on `/settings/folders`.

Whatever is faulty is left out, with everything below a folder that is
left out, and named on the page about the library; the rest is read. A
folder that names a slug not in the library keeps it, and the page about
the library lists it.

# Folders

Folders only order: a bundle may stand in any number of folders or in
none, and stays the same bundle. The start page has two ways in: a search
field over every bundle (a form sent by GET to `/search`, which also
answers a whole question: when few pages hold every word, pages with
some of the words follow and a line says so), then the
folders of the top level as compact cards and below them the bundles that
stand in no folder; without folders it shows every bundle. Below the
search field a sample search links to the title of a bundle in the
language of the interface. With folders, two links switch between
"Folders" (`/`) and "All bundles" (`/?view=all`), which lists every
bundle by title. A folder page `/folders/<id>` shows
the way back to the start, a search field for the folder, its subfolders
and its bundles. The start page of a bundle and the breadcrumb of a page
show the way to the bundle through its folders, such as "Library ›
Machines › Lamps".

An admin selects one bundle under Settings → Featured bundle.
"Apply for everyone" shows the banner on the home page in every layout.
On the start page of a bundle the admin finds the button "Feature on
home page" beside the path. It features that bundle at once and then reads "Remove
from home page", which clears the choice again (`toggleFeatured()` of
`src/app/settings/featured-action.ts`).
"No featured bundle" restores the usual start page. The viewer stores
the choice in `featured.json` in the data directory. When the bundle
is missing or empty, the banner stays hidden.

The banner is a compact dark strip with the title and description of
the bundle, without a picture in any layout (decision 93). With history enabled, Continue reading
links to the reader's last available page below the banner.

A card of the start page (`FolderCards`, `BundleCards` in
`src/components/tiles.tsx`) is a small square, the name, a line of
content and the extent ("1 folder · 2 bundles", "17 pages"). The square
shows the cover image of a folder, else the photo of a folder as on the
tiles (decision 95), and the cover of a bundle where there is one, else
the symbol of a bundle; the line of content of a
folder names its subfolders and then the titles of its bundles, up to
three and then "and 2 more", that of a bundle its description. A folder
with a `description` shows it in place of that line, on its card and on
its tile.

The front matter of the root `index.md` of a bundle may give a short name
in `x-okf-viewer-short-title`, one line of up to 80 characters
(`src/lib/short-title.ts`). The search shows it before the full name of
the bundle, and the reading bar on a phone shows it in place of that name.
Without it the full name stands and wraps. The viewer never guesses a
short name from a slug (determination GL).

A tile of a folder page is an image 3:2, the kind, the name and the
extent. The images of cards and tiles are decoration with an empty
alternative text:

| Tile | Image |
| --- | --- |
| a folder with `image` | the image, served by `/folder-image/<id>` only when its first bytes are those of a JPEG, PNG or WebP file and it has at most 10 MB |
| a folder without one, or whose image is missing | `public/illustrations/folder.webp`, a photo of an empty steel folder with a walnut tab |
| a bundle with a cover, the first image of its root `index.md` | the cover, through `/media/` |
| a bundle without one | `public/illustrations/bundle.webp`, a photo of a stack of white pages tied with steel bands, on walnut |

# The sources in the settings

`/settings/sources`, for the admin (permission `sources`), lists the
sources of `library.json` with `SourceManager` of
[@okfmono/okf-react](../packages/okf-react.md). The admin creates, changes
and deletes Git sources: identifier, address, branch or tag, path in the
repository, layout and the name of the token variable, never a token; the
page says whether the variable is set. A directory or a zip file names a
path on the server; it is set by whoever runs the application and can only
be deleted here. The server actions in `src/app/settings/sources/actions.ts`
check the permission themselves and write through `saveGitSource()` and
`deleteSource()` of `src/lib/store.ts`, with the checks of reading: they
replace only the list `sources` and keep every other field of the file as
it stands, faulty folders included. While the list of sources has an
error, nothing is written and the page names the error. After a change the
next request reads the library again.

# The extensions in the settings

`/settings/extensions`, for the admin (permission `extensions`), lists the
extensions of the register of [@okfmono/okf](../packages/okf.md): Maps,
Skills and plugins, Hazards, and the Structured Concept Profile. Each stands with
what it reads and a button that switches it. The server action in
`src/app/settings/extensions/actions.ts` checks the permission itself and
writes through `src/lib/extensions.ts`.

The choice stands in `extensions.json` of the data directory as the list
`off`. Without the file every extension is on, and so is one the file does
not name. The set belongs to what the index is built from
(`src/lib/library.ts`), so the request after a switch builds it anew.

While Skills and plugins is off, the menu has no entry "Plugins", the page
`/plugins` and the route `/plugins/<file>` answer 404, and `/llms.txt`,
`/agents.md` and `/openapi.json` name no plugins. While Maps is off, a
bundle offers no "Contents by" and MCP has no tool `bundle_maps`. While
Hazards is off, a page of the type `OKF-Hazard` shows as any page, a
block `warning` shows as code, `/bundles/<slug>/hazards` answers 404 and
MCP has no tool `bundle_hazards`. While Embeds is off, an embed shows as
the link it is, no page has the switch "Embeds", and `read_page` of MCP
gives neither `embeds` nor `resolved`. While the
profile is off, no page shows the panel "Concept", `/concept/<id>` answers
404 and MCP has no tool `find_concept`. Comments and ratings stay on their
pages through the address they were last seen at
([@okfmono/okf-comments](../packages/okf-comments.md)).

# Hazards

A concept of the type `OKF-Hazard` shows its body in a box in the colour
of its level (`HazardBox` of [@okfmono/okf-react](../packages/okf-react.md)),
without its description as a lead, and below it "Applies to" with the
concepts it belongs to, with the name of their bundle when it is another.
A concept with hazards shows each of them in full above its body, the
gravest first, the title leading to the page of the hazard
(`src/components/hazards.tsx`, `pageHazards()` and `hazardConcepts()` of
[@okfmono/okf-index](../packages/okf-index.md)). A fenced block of the
language `warning` in any body shows as a box too. The start page of a
bundle with hazards has the tool "Hazards", which leads to
`/bundles/<slug>/hazards`.

# Embeds

A link with the title `embed` that stands alone in its paragraph is an
embed (`embeds` of [@okfmono/okf](../packages/okf.md)). The reading page
sets the text of the concept it leads to in its place
(`src/components/embeds.tsx`). `embedder()` gives `RenderContext.embed` of
the renderer. It reads the target from its own file, takes the whole body
without the title or one section, and renders it with a context of its
own, so that links and images resolve from the target and its places
carry no IDs. An embed inside that text is set in the same way, up to
three levels deep and never a page that is being set in already
(`mayEmbed()`). What cannot be set in stays a link.

The text stands in `EmbedFrame` of
[@okfmono/okf-react](../packages/okf-react.md), with the badges of the
target, its revision in a bundle with the profile and the number of open
comments the reader may see on it. The route counts them before it
renders (`embeddedPages()`, `listComments()` of
[@okfmono/okf-comments](../packages/okf-comments.md)). A target of the
type `OKF-Hazard` stands as its `HazardBox` while Hazards is on, and the
page then leaves it out of the boxes above its body. The headings of the
text stand one level below the heading under which the embed stands.

A page with at least one embed shows the switch "Embeds" with "Resolved"
and "Source" beside the button of its panel. The server action
`setEmbedView` keeps the choice in the cookie `okf-embeds` for a year
(`src/lib/embed-view.ts`). "Resolved" is the view without a cookie. The
page of a target lists the pages that embed it under "Linked from".

# The folders in the settings

`/settings/folders`, for the admin (permission `folders`), sets the
title of the library at its top (`setLibraryTitle()` of
`src/lib/folder-store.ts` writes or removes only the field `title`, and
without it the viewer is called OKF Viewer), shows every
folder of `library.json` as an indented tree with its extent and the
number of its bundles that are not in the library, names the faulty
entries, and creates a folder from a name and a place; its id comes from
the name (`slugify()`, with `-2`, `-3` … when it is taken).
`/settings/folders/<id>` renames a folder, moves it (not into itself or
below, not deeper than three levels), takes a cover image, chooses its
bundles from those of the library with a filter, removes a bundle that
left the library, and deletes it with its subfolders. The forms are those
of `folder-manager` of [@okfmono/okf-react](../packages/okf-react.md); the
server actions in `src/app/settings/folders/actions.ts` check the
permission themselves and write through `src/lib/folder-store.ts`.

The store writes only the list `folders`: a changed folder keeps its
place, a new one comes last, a faulty entry stays as it stands, and a
change is refused when it would add a fault the list did not have (a
twin name, a level too deep). An uploaded cover image, JPEG, PNG or WebP
by its first bytes and at most 10 MB, lies in `folder-images/` of the data
directory as `<id>-<time>.<extension>`; the folder names it with its
absolute path. Replacing or removing it, or deleting the folder, deletes
the file, but only a file the application stored there. A server action
takes up to 11 MB (`experimental.serverActions.bodySizeLimit` in
`next.config.ts`).

# Keeping the index current

`src/lib/library.ts` holds the library on `globalThis`. On the first
request, and then at most every `OKF_REFRESH_SECONDS`, a request reads the
library and every source again with `loadSources()`. When the list of
sources or the version of one of them changed, or the index file is
missing, the index is built into a new file and moved into place, and the
comments and ratings written before they had a lasting identity get it
(`adoptPlaces()` of `@okfmono/okf-comments`); a change
of the folders or the title alone needs no new index. Requests that arrive
meanwhile wait for the same check. When the library file cannot be read,
is not JSON, is no object or has no list `sources`, the last state stays
with the reason, and neither the index nor the fetched sources are
touched; before any state the library is empty with the reason. A file
with `"sources": []` is a library without sources. A source that cannot
be fetched is read from its last fetched state, and its result names the
reason.
`instrumentation.ts` starts the first read when the server starts.

"Read now" on `/status` waits for a read that is running, then reads
the sources again and builds the index anew even when no version
changed; so does `POST /sync`, for a script with `OKF_SYNC_TOKEN` or a
signed-in admin. The state keeps the last read: when, how long, whether the
index was built, and the last failure with its time. The answer of
`/sync` names each source with its state: `read`, `cached` when fetching
failed and its last state was read, or `failed` when there is none.

# Routes

| Address | What |
| --- | --- |
| `/` | folders of the top level and the bundles in no folder; with exactly one bundle and no folder, a redirect to that bundle unless Tide, Prism, Carbon, Salvia or a featured bundle calls for the overview |
| `/folders/<id>` | a folder; an unknown id is 404 |
| `/bundles/<slug>` | the start page of a bundle: the path through its folders, the summary with its views, contents, maps, comments, plugins, and for the admin the button that features it |
| `/bundles/<slug>/read` | the root `index.md` of a bundle, or its first page |
| `/bundles/<slug>/read/<route>` | a page by its route; an unknown route is 404 |
| `/bundles/<slug>/findings?severity=…&code=…` | the findings of one bundle (`src/lib/findings.ts`): whether it conforms with OKF, the counts per severity, a filter by severity and code, and the findings by file, each file with a link to its page. The findings across bundles of the profile and the pages due for review now (`stale`) are among them, and no text names a path of the server. Everyone who reads the bundle sees the page. The start page of a bundle links here with the counts, and a page with findings links to its own section |
| `/graph?bundle=<slug>&index=…&log=…&orphans=…` | the graph of one bundle, chosen in a list; without a choice the first bundle by title; three boxes for index files, the log and pages without links take effect at once (`GraphOptions` in `src/components/graph-options.tsx`, a button only without JavaScript); linked in the header and from each bundle |
| `/tags?bundle=…` or `?folder=…` | the tag cloud of every bundle, of one bundle, or of the bundles of a folder and its subfolders; linked in the header, from each bundle and from each folder |
| `/tags/<tag>?bundle=…` or `?folder=…` | the pages with a tag in the same scope, by title and then bundle; a tag of the head line of a page links here for its bundle; a tag no page of the scope carries is 404 |
| `/types?bundle=…` or `?folder=…` | the types of the concepts of every bundle, of one bundle, or of the bundles of a folder and its subfolders, as a cloud with their counts; linked in the header, from each bundle and from each folder |
| `/types/<type>?bundle=…` or `?folder=…` | the concepts of a type in the same scope, by title and then bundle; the type in the head line of a concept and the label above its title link here for its bundle, and a link leads to the same type in every bundle; a type no concept of the scope carries is 404; "All types" leads back to the cloud of the same scope |
| `/search?q=…&folder=…&bundle=…` | the search over every bundle, or over the folders (each with its subfolders) and bundles named, any number of each (`readScope()` of `src/lib/search-scope.ts`), with "Search in" as chips that send the form again on a change, the hits per bundle in its list, below it one line with the button "Filter" (the facets of content language, trust and lifecycle) and the filters set as chips that remove them, then the count with where the search looked. The introduction stands only while there is no query. Each hit leads with its title and names its content language, its bundle (with the short name of the bundle before it where the bundle has one) and its trust in one line, with the place, the type and the path behind "Place and type"; with no hit the same words in every bundle and without the filters, each counted, where they find something |
| `/concept/<id>?bundle=…&all=1` | a concept by its id under the OKF Structured Concept Profile (`src/lib/concept.ts`): leads to the page that carries it at the highest revision, in the language of the reader if a page has it, in the bundle named if it is among them. With several such pages, or with `all=1`, it lists every page with the id. An id no page of the library carries is 404. The concept id in the panel "Concept" of a page links here with `all=1` |
| `/welcome` | the welcome page, the landing page of the application; the first visit to `/` leads here once |
| `/about` | the library file, the bundles with their conformance, the errors of the file, folders that name missing bundles, the sources, a table of the bundles that have findings with a link to the findings of each, and the findings of the sources, which belong to no bundle; for the admin "Read now" below the first rows |
| `/media/<slug>/<file>?v=…` | a file of a bundle that the index lists as media; everything else is 404 |
| `/plugins`, `/plugins?bundle=<slug>` | the plugins an admin approved, of every bundle or of one (`src/app/plugins/page.tsx`): the address of the instructions for an agent, the commands for Claude Code and Codex with the configured origin of the viewer, and every plugin with its version, its origin, its zip file and its skills. Before the first approval it says that no plugin is released yet. "Plugins" under "Explore" leads there, the tool "Plugins" of a bundle with an approved plugin, and a line on the page of a skill or a plugin that an approved plugin carries |
| `/settings/plugins` | With Skills enabled and an origin, admins see every candidate with its files and findings and approve it. They deprecate, rename, withdraw or roll back a plugin. They can block one older version, whose files are deleted and whose addresses answer 404 from then on. The Viewer regenerates candidates and checks the session, origin, digest and revision before committing. The origin is `OKF_URL`, HTTPS or the loopback host, and without it the address of the development server outside production (`releaseBase()` in `src/lib/release-admin.ts`) |
| `/plugins/<id>/<version>/<artifact>` | The approved `plugin.zip` or `marketplace.zip` from `plugin-releases/store.sqlite`. The same store supplies the file addresses. The first approval freezes the marketplace name. Withdrawal blocks all versions before evaluating the ETag. |
| `/plugins/<id>` | The approved plugin, publisher, source, state, skills, files and checksums. `pluginLanding()` checks the stored texts against a digest recorded at approval. It limits previews to 8192 UTF-16 code units per file and 65536 in total. `SharePlugin` and `PluginInstall` in `src/components/plugin-install.tsx` handle clipboard fallback and keyboard navigation. The client tabs separate local registration from installation. The subpaths `install.json` and `install.md` describe the same selection. The shortcut `latest/plugin.zip` sends a temporary redirect to the pinned address under `OKF_URL`. |
| `/plugins/<file>` | `marketplace.json`, `marketplace.zip`, `<plugin>.zip` and `install.md` of the approved plugins (`publishedDownload()` in `src/lib/published-plugins.ts`), 404 before the first approval. The marketplace is named after the title of the library as a slug, `okf-viewer` without one (`marketplaceOf()` in `src/lib/plugins.ts`); open |
| `/folder-image/<id>?v=…` | the cover image of a folder |
| `/api/search?q=…&folder=…&bundle=…` | the search over every bundle as JSON, or over the folders and bundles named, any number of each, with the facets; with `suggest=1` at most eight titles of the same bundles, for the search of the header, the title of the bundle as context; 400 for a query over 200 characters, 404 for an unknown folder, 503 without an index |
| `/api/graph?bundle=<slug>&page=<pageId>&depth=1\|2` | the local graph of a page as JSON; 400 for a malformed request, 404 for an unknown bundle |
| `/sign-in?next=…` | signing in with username and password or a passkey; `next` is a path of the application to return to. While there is no account, the form for the first admin with the setup token |
| `/sign-up` | signing up while `OKF_SIGN_UP` and a mail server allow it, else a sentence that the admin creates the accounts |
| `/forgot-password` | the e-mail address of an account, for a link to a new password; only with a mail server |
| `/reset-password?token=…` | the new password, twice; the link of the message leads here through the library |
| `/account` | the own account: password, e-mail address (with a mail server), passkeys, signing out; for every signed-in role |
| `/users` | the user management: create accounts, set role and password, ban, delete, and the API keys of agents (shown once); for an admin, the start page for others |
| `/comments?state=open\|archived\|all&bundle=<slug>&author=<id>&page=<n>` | every comment, the latest change first, for every signed-in account and for guests when the admin allows it; the admin archives and reopens here; open ones by default; filtered by bundle and author, chosen among the bundles and authors of the comments; 20 to a page, with "Previous" and "Next" that keep the filters; each with its page, bundle and place, and "Open at its place", which opens the page in the comment mode with the dialog of the place; a guest who may not read them is sent to sign in |
| `/layout` | the choice of a style variant for oneself, kept in the cookie `okf-style`: "Use for me" and "As for everyone"; for every signed-in user and the admin, for guests when the admin allows it, else to sign in |
| `/favorites` | the own favorites across the bundles, each with its bundle, and the reading history of the account: the pages a user or the admin rated, from the stars of a slider on (four by default, `min` in the address); a page no longer there is named without a link; a guest is sent to sign in |
| `/status` | the state of the instance for an admin: the last read with its duration and result, the button "Read now", the sources, the table of the bundles that have findings as on `/about` and the findings of the sources, the configuration (`library.json`, the library file of `OKF_LIBRARY` it was seeded from, the data directory, the accounts, whether the setup token and the instance token are set, the main address, where the secret comes from, the sign-in limit, the style variant) and the version with `OKF_COMMIT` and `OKF_BUILT_AT` |
| `/settings` | the settings of the instance as tiles with a photo from `public/settings/` (below 768 pixels a small photo at the left of each entry, from there the wide photo on top): users, layout, guests, visibility of bundles, status, sources, folders, extensions; for an admin, the page to sign in for others |
| `/settings/sources` | the sources of the library: Git sources to create, change and delete, a directory or zip file to delete, and "Read now" below the introduction; for an admin, the start page for others |
| `/settings/folders`, `/settings/folders/<id>` | the title of the library, the folders and one folder to edit: name, place, cover image, bundles, deleting; for an admin, the start page for others |
| `/bundles/<slug>/hazards` | the hazards of a bundle, the gravest first, each with its level, title, description and the concepts it applies to; 404 while the extension Hazards is off |
| `/settings/extensions` | the extensions of the viewer, each with a switch; for an admin, the start page for others |
| `/settings/visibility` | which bundles guests and signed-in accounts see: every bundle of the library with its level, "Everyone" (the default), "Signed-in accounts" (users and agents alike) or "Admins only", saved with one button; the levels stand in `visibility.json` of `OKF_DATA`; for an admin, the start page for others |
| `/settings/access` | what guests may beyond reading: "Read comments" and "Choose a layout", each with a switch, only signed-in accounts by default; the choice stands in `access.json` of `OKF_DATA`; for an admin, the start page for others |
| `/sync` | POST: reads the sources anew and builds the index anew; with `OKF_SYNC_TOKEN` as bearer token or the session of an admin from the own address; 400 for a token in the address, 401 without either, 403 for another address or role, 500 when reading fails; else `readAt`, `durationMs`, `built` and `sources`, each with `id` and `state` (`read`, `cached`, `failed`) |
| `/settings/styles` | the choice of the style variant for everyone, with the way to the editor; for an admin, the start page for others |
| `/settings/styles/customize` | the editor of a custom style variant; for an admin |
| `/style.js` | the script that sets the style variant that applies on the page before it is painted, the own choice where it applies |
| `/api/comments?bundle=<slug>&route=<route>&state=…` | GET: the comments of a page with what the visitor may do, for every session and for guests when the admin allows it, else 401; POST: a new comment on a place, for a session with the permission to comment; 401 without one, 404 for an unknown page |
| `/api/comments/<id>` | PATCH `{ "text": … }` a reply to the own comment, or to any for the admin and agents, `{ "state": "archived" \| "open" }` archiving and reopening by the admin; 403 for a reply to the comment of another, 404 for a comment that does not exist, 409 for the same state |
| `/api/style` | GET: the variant that applies, its base and where it comes from; PUT `{ "id": … }`: the choice of the admin |
| `/api/style/personal` | PUT `{ "id": … }`: the own choice, as a cookie, for whoever may choose (401 for a guest who may not); DELETE: back to the variant for everyone |
| `/api/styles`, `/api/styles/<id>` | GET: the custom variants; PUT and DELETE: save and delete one, for the admin; 401 without a session, 403 for another role |
| `/api/auth/…` | the routes of the accounts library: signing in and out, the session, the password, passkeys |
| `/mcp` | the MCP endpoint for agents over every bundle of the library, POST only, with the API key of an agent in `Authorization: Bearer okfa_…`: the protocol 2026-07-28 with skills, and the revisions of 2025 without a session; with the comment tools, as the agent's account; 401 without a key or with a session only, 403 for another role, 405 for GET and DELETE |
| `/llms.txt` | the orientation for language models after llmstxt.org: what the application is, its interfaces and pages, with the address of the request; open |
| `/agents.md` | the instructions for agents: connecting Claude Code, Codex or another harness to `/mcp` with an API key, the tools, the rules; open |
| `/openapi.json` | every route with its inputs as OpenAPI 3.1, made at the request; open |

# Accounts, comments and ratings

The application has the accounts, comments and MCP endpoint of
[@okfmono/okf-next](../packages/okf-next.md), as
[Accounts, comments and MCP](../concepts/accounts-and-mcp.md) describes.
The accounts lie in `users/` of `OKF_DATA`. The header shows "Sign in" or the
menu of the account. Every signed-in account sees every comment. A guest
sees them only when the admin allows it on `/settings/access`
(`access.json` of `OKF_DATA`, read by `readGuestAccess()` of
`@okfmono/okf-next`). For whoever reads comments a speech bubble in the
header switches the comment mode: every paragraph, list item, table,
heading and image of the body of a reading page (`data-comment-body` in
`src/components/reading-page.tsx`) is then a place to comment on, and so
is each field of the panel "Concept" in the details of a page under the
profile (its identity, translations, copies and each relation), with a
bar at the bottom and a dialog. In the mode and outside it a place with
open comments carries a speech bubble with their number, which shows its
thread in the panel of the page. The row of actions of a reading page has the
button named "Comment on the whole concept" (on a page that is no concept "Comment
on the whole page"), which shows the word "Comment", with the number of the open comments on the page as a
whole, which needs no comment mode, and the button "Page details" shows
the number of the open comments on the panel "Concept";
A user writes comments and replies to his own. The admin and agents reply
to every one, and a guest only reads, with the line "Sign in to write a
comment" in the dialog.
`src/app/api/comments/` serves the routes of the package and takes the
title of a page from the index. `src/lib/instance.ts`
sets up the accounts with the data directory; `src/app/account-actions.ts`
holds the server actions that call those of the package.
Below every reading page stand the stars of the page: everyone sees the
average and the count, a user or the admin sets one to five stars, a
guest gets the way to sign in. `ratePage()` in `account-actions.ts`
takes the title from the index and calls `rateAction()` of the package;
the menu of the account links `/favorites` for a user and the admin, and the header links `/comments` for whoever may read comments.

# Style variants

The admin chooses the look of every page for everyone under "Layout" in
the menu of the account: OKF, Standard, Elegant, or a variant of their
own made in the editor, with colours, the name in the header, the text of
the footer, fonts, sizes, corners and the reading width. The editor saves
over the variant of one's own that applies ("Save") or as a new one under
a name that no variant has ("Save as new layout"), and a shipped variant
only as a new one
([@okfmono/okf-styles](../packages/okf-styles.md)). The variants lie in
`styles/` of `OKF_DATA`; `OKF_STYLE` names the one that applies until the
admin chooses. The layout loads `/style.js` in its head and renders the
title and the footer of the variant that applies.

Every signed-in user and the admin may also choose one of these variants
for themselves on `/layout`, which "Layout" in the group "Explore" of the
header links. The choice stands in the cookie `okf-style` of the browser
and applies in `/style.js` and in the texts of the shell
(`currentPersonalStyle()` of `@okfmono/okf-next`). A guest may choose
only when the admin allows it on `/settings/access`. Only the admin
changes the variants themselves. `src/app/settings/access/` holds the page
and the server action of the access of guests, which checks the
permission `users` itself.

# Who sees which bundle

The admin gives each bundle a level on `/settings/visibility`
(`bundle-visibility` of `@okfmono/okf-next`). A bundle someone may not
see is missing for them everywhere, as if it were not in the library: the
index leaves it out of every query (`scope` of `@okfmono/okf-index`).
`loadLibrary()` of `src/lib/load.ts` finds the account of a page and
leaves the hidden bundles out of the library and its folders. The routes
of the search, the graph, the comments, the media and the files of the
approved plugins run in `scopedRoute()`, the actions that rate, save a page or feature a bundle
in `asRequest()`, and MCP with the account of its key. Reading the
sources and building the index run in `asLibrary()` and see every bundle.
Comments, ratings and saved pages on a hidden bundle stay stored and
unseen. An approved plugin made from a hidden bundle is left out of
`/plugins`, its page, `marketplace.json` and its files for that reader
(`src/lib/published-plugins.ts`), and the archive of the whole
marketplace answers 404 to a reader who does not see every plugin.

# Safety

The page about the library shows names of directories and files, never
where they lie on the server, and takes those paths out of errors and
findings. `/media/` serves only files the index lists with a media type,
through `realFile()` inside the root of the bundle; it and
`/folder-image/` answer with `nosniff` and
`Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`,
so an SVG cannot run script, and with the matching version `v` the answer
may be cached for a year; every answer carries
`X-Content-Type-Options`, `Referrer-Policy` and `X-Frame-Options`, and the
pages ask search engines not to index them. A token is never shown.

# Languages

English and German. The labels of the packages (`okfEn`, `okfDe`) are
spread into the texts of the application in `src/i18n/en.ts` and
`src/i18n/de.ts`, which hold the German of the application. The cookie
`okf-locale`, set by the switch in the header for a year, decides; without
it the first language of `Accept-Language` that the application knows,
else English. Texts of a bundle stay as the bundle wrote them.

# As an image

`docker/Dockerfile` builds the library into an image from the standalone
output of Next.js (`output: "standalone"` with the root of the workspace
as `outputFileTracingRoot` in `next.config.ts`): Node 22 with `git`, the
user `node` (UID 1000), port 3000, the data directory `/data`, and as seed
an empty `library.json` (`/app/seed/library.json`) or the example bundles
(`/app/examples/library.json`, with this bundle and the two handbooks of
`manuals/` as further sources in the folder Knowledge, which the image
copies to `/app/knowledge` and `/app/manuals`), or the same from GitHub
(`/app/examples/library-github.json`, with the token in
`OKF_SOURCE_OKFMONO`). The container reads the tokens of Git sources from
`docker/sources.env` or from the `.env` of the project. `docker/compose.vps.yml` runs it behind
Traefik, after a short service `data-owner` that gives the data directory
to UID 1000 and the directory of the backups before every start, and
with the service `backup`, which runs `docker/backup-loop.mjs` from the
image once at its start and then daily: an archive of `library.json`,
`users/`, `styles/` and `folder-images/` with the database of the
accounts copied by the backup function of SQLite and checked, kept 14
days, in `OKF_BACKUP_DIR`. Older archives are removed only after a backup
that succeeded; with `--once` it runs once and exits with 1 when the
backup failed. The workflow "Image" runs it so against the started
image, restores the archive into a fresh data directory and starts a
second container on it; `tests/backup.test.ts` restores accounts,
comments and replies. `docker/backup.sh` does the same through cron
where there is a terminal. The workflow "Image" publishes the image as
`ghcr.io/<owner>/okf-bundle-viewer`; the workflow "Sync" calls `POST /sync`
of an instance after a push to `main` that changes `examples/` or
`knowledge/`, with the repository variable `OKF_SYNC_URL` and the secret
`OKF_SYNC_TOKEN`. `INSTALL.md` at the root describes
the installation on a VPS step by step.

# Layout

```
apps/bundle-viewer/
  package.json, next.config.ts, postcss.config.mjs, tsconfig.json
  playwright.config.ts
  public/illustrations/     folder.webp and bundle.webp
  public/icons/, favicon.ico  the mark of the application, in the header
                            and as the icon of the page
  public/settings/          the photos of the tiles of /settings
  src/app/                  the routes, the layout, globals.css
  src/components/           tiles, the reading page, the choice of a bundle,
                            the language switch, notices
  src/i18n/                 the texts and the choice of language
  src/lib/                  configuration, the library file, folders, addresses,
                            the library and its index, the type of an image,
                            the scope of a tag page and of a search, the setup
                            of the accounts
  src/instrumentation.ts    the first read and the setup of the accounts at start
  scripts/manual-screenshots.mjs  the screenshots of the handbooks and the article
  test/app.test.ts          Vitest
  e2e/                      Playwright specs and the library they read
```

# The screenshots of the handbooks

`npm run screenshots --workspace=apps/bundle-viewer` runs
`scripts/manual-screenshots.mjs`: it starts `next dev` on port 3393 with
the library of `examples/` in a fresh data directory and a setup token of
its own, creates the first admin, a user and an agent with a key, leaves
a comment and a rating, and photographs the pages at 1280 pixels in
English (one at the width of a phone) into `images/` of the handbooks
in `manuals/` that use them. Among them are the pictures of the
extensions: a page with its hazards, the page of a hazard, the hazards of
a bundle, a block `warning`, a page read along a map, the panel Concept,
the page of the plugins and the switches. A picture also goes into
`images/` of the article `introducing-henniokf` or of the guide
`henniokf-publishing` when it already holds one of that name. The guide
has pictures of its own, taken with `optional()`, which reports a
failure and goes on: the welcome page, the findings of a bundle, an
embed and an embedded hazard, the switches for guests, the editor of a
layout, a bundle in focus, the favorites with the history, the
choice of a layout for oneself. The browser
carries the cookie of the welcome page, so that `/` shows the start page
and not the welcome of a first visit. Before a picture it puts placeholders in
place of the paths of the computer, and covers a new API key. It needs a
free port 3393 and Playwright with its Chromium. After a change of the
interface, run it again.

# Tests

- **Vitest** (`test/contract.test.ts`: the list of routes in `src/lib/contract.ts` against the route files under `src/app/`, and the three descriptions; `test/app.test.ts`): the configuration, the library file and
  what is wrong with it, the folders (levels, circles, twins, limits, the
  tree, orphans), the addresses, the type of an image, a library with a
  directory of several bundles and a zip file read relative to the library
  file, a new index after a change of a bundle but not of the folders, the
  last state when the library file goes away or is broken, with its index
  and fetched sources, a list of sources empty on purpose, a source read
  from its last state, and no configuration.
- **Playwright** (`npm run test:e2e`): built and started on port 3383 with
  `e2e/library/library.json` (two bundles of its own in a directory of
  several, and the fixture `okf-acme-retail` of `@okfmono/okf`) and a
  fresh `.data-e2e`. The start page with its search field, the cards of
  folders and a cover image,
  the way through folders to a bundle, 404, a reading page with the image
  viewer and the local graph in the panel of the page, the root index of a
  bundle with its contents, breadcrumb and "Linked from" in the panel, a
  footnote and the tier badge that open the panel at their target, the
  panel pinned as a column at 1600px and back on "Details" on the next
  page, a deprecated page with its replacement, the local graph widened
  and in full screen, the search
  filtered by type, the language of the browser, the graph of a bundle and the choice of
  another, the graph from the header, the tag cloud over all, one bundle
  and a folder, the tags of a page, the media route, the search over all, by bundle and in a folder, the page about the library,
  German, and the cards, the drawer of the contents and the panel of the
  page from the right, which keeps the reading position, on a phone; axe
  with WCAG 2.1 AA on every page, with reduced motion, so that the
  contents that fade in are measured in their final colours.
  The accounts: the project "setup" (`e2e/accounts.setup.ts`) creates the
  first admin on the page to sign in, first with a wrong and then with the
  setup token of `playwright.config.ts`, then a user and an agent with an
  API key in the user management, and remembers the sessions.
  `e2e/accounts.spec.ts`: a wrong password, the way to sign in from a page
  and back, the gates of `/users`, `/account` and `/status`, the admin on
  `/status` without the value of the setup token and with "Read now", a guest without the speech bubble, a user who
  switches the comment mode on, comments on a paragraph with markup that
  stays text, replies, sees the mark, comments on the page as a whole and
  ends the mode after a reload, the speech bubble beside its place outside
  the mode, its thread in the panel over the page and in place of a
  pinned graph, which comes back with "Back", the admin who sees the comment of the
  user, replies, archives, shows archived and reopens, `/comments` for a
  user with his own comment, the filter by bundle and the choice of the
  author, and the comment opened at its place from the list, a user who
  reads the comment of the agent without "Reply" and is refused a reply,
  a user who chooses Elegant for himself on `/layout` which a guest does
  not see, and goes back to the layout for everyone, a guest without
  comments and without `/layout`, and for the
  admin with the filter by author and bundle, resetting it, paging through 21 comments with the filter kept, archiving, the filter "Archived" and reopening,
  the last admin who cannot be demoted, the key of the agent read with
  clients of the protocol 2026-07-28 and of the SDK 1, and 401 without a
  key or with a session, 405 for GET.
  `e2e/ratings.spec.ts`: a guest who sees the stars but no choice and is
  sent to sign in for `/favorites`; a user who rates with a click and the
  arrow keys, keeps the stars after reloading, and finds the page in
  `/favorites` through the menu, with the slider that keeps `min` in the
  address, with axe; an admin whose stars count into the average and who
  removes them again.
  `e2e/styles.spec.ts` runs in the project "styles" after all others,
  because a choice changes every page: the script for a guest, 401 and
  403 for a guest and a user, the admin who chooses Standard and Elegant
  through the menu with axe on the choice and on a reading page, and who
  saves a variant with a name in the header in the editor with "Save as
  new layout" (a shipped variant offers no "Save"), sees it on a reading
  page, writes over it with "Save", is refused the same name for a new
  one, and deletes it again. `e2e/folders.spec.ts` also removes the title
  of the library, finds "OKF Viewer" on the start page and sets it again.
  `e2e/extensions.spec.ts` runs in the project "extensions" after all
  others: a guest and a user who do not reach `/settings/extensions`, and
  the admin who switches Skills and plugins off, finds `/plugins` gone and
  switches it on again, then the same for Maps, and who sees the hazards of
  the garden guide as boxes, switches Hazards off and sees plain pages,
  and who reads a page with two embeds, chooses "Source", finds the choice
  kept, and switches Embeds off and on. `e2e/guests.spec.ts` runs there
  too: a guest and a user who do not reach `/settings/access`, the admin
  who lets guests read the comments, a guest who reads them in the list
  and in the comment mode without a field to write, and the admin who
  takes it back, then the same for choosing a layout, where a guest's
  cookie no longer applies once taken back. `e2e/visibility.spec.ts`
  runs there too: a guest and a user who do not reach
  `/settings/visibility`, the admin who shows the garden guide only to
  signed-in accounts, a guest who no longer finds it on the start page,
  in the search or at its address while a user does and an agent finds it
  over MCP, then "Admins only", where the user and the agent no longer
  find it, and "Everyone" again.
  `e2e/sources.spec.ts` and `e2e/folders.spec.ts` run in the project
  "settings" after all others, because a new source or folder is seen by
  every request that follows. The sources: a guest
  and a user who do not reach `/settings/sources`, the admin who reaches
  it through the menu, sees the two directory sources, is refused a token
  variable without `OKF_SOURCE_`, creates a Git source and deletes it
  again, with axe; and `/sync` with the instance token, without it, with a
  wrong one, with a token in the address, and with the session of the
  admin. The folders: a guest and a user who do not reach them, the admin
  who reaches them through the menu, sees the tree, the faulty entry and
  the bundle that left the library, is refused a twin name, creates a
  folder below another, renames it, moves it to the top level, uploads a
  cover image that the card on the start page shows, chooses a bundle with
  the filter, deletes the folder, and removes a bundle that left the
  library from a folder, with axe.

# The semantic search

`src/lib/semantic.ts` reads `OKF_EMBEDDING_MODEL` and holds the service of
[@okfmono/okf-embeddings](../packages/okf-embeddings.md) on `globalThis`.
The files of the model lie in `models/` and the vectors in
`semantic/vectors.sqlite` of the data directory. The library calls
`scheduleSemantic()` after it published an index and at its first load,
so the vectors follow in the background and no request waits for them.
The MCP route hands `mcpSemantic` to the server, whose tool `search` then
answers in the mode `hybrid` once the vectors match the index. The page
`/settings` shows one line for the admin with the model, the state and the
number of pages, to read only. A name that is no profile, a missing file
or a wrong digest makes the search unavailable and says so there and in
the log. The viewer starts all the same and never takes another model.
`next.config.ts` keeps `@huggingface/transformers` and `onnxruntime-node`
outside the bundle and traces the native binding into the standalone
output.

# Live access before installation

The plugin page and marketplace list which skills can use MCP and which
need it. Filtering the list leaves the notice for the whole download
visible. The Viewer displays the configured HTTPS endpoint and the data
sent by a query. The user connects an agent separately.

# Layouts for mixed libraries

The [style variants](../packages/okf-styles.md) Prism, Carbon and Salvia
share `LibraryHome`. It counts only the bundles returned by `loadLibrary`
and their pages. The catalog retains the folder switch, covers and links.
A featured bundle follows the search area. Personal choices and custom
variants use the home page of the active base. The decorative graphics
ship in `public/layouts`. Pictures in the catalog come from the covers
of the visible bundles and folders.
Prism and Salvia use initials from the title when a bundle has no cover.
