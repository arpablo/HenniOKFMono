# Decisions: The application

Decisions and determinations on the one application, its name and start, addresses, start page of the library, landing page, status page.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

11. Withdrawn by decision 21.
12. **The application** (2026-12-06): a web application that shows
    several bundles; its sources are configured. The folders use the
    photos of an empty steel folder and of a bundle (`folder.webp`,
    `bundle.webp`), which the user supplied. Determinations AG to AM.
15. **Determinations Y to AM confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
21. **One application** (2026-12-07): the bundle viewer is the only
    application. With `OKF_BUNDLE` it is seeded with one bundle, and a
    library of one bundle without folders opens that bundle from the
    start page.
22. **The application is called bundle viewer** (2026-12-07):
    `apps/bundle-viewer`, package `@okfmono/bundle-viewer`. Determination
    DK.
47. **Every open determination confirmed; the start page; an article**
    (2026-12-08): every determination that was still open, CD to EB and
    EO, as they stand below under "Determined by Claude, confirmed".
    Then the fourth step of the suggestions of decision 43, the start
    page. Alongside, a bundle with a Medium
    article of 10 to 12 minutes that presents the application, its
    motivation and its features, with concept pages that go into the
    detail, after the model of the earlier articles on the application;
    it lies in the folder Knowledge of the library.
55. **"Explore" in the header menu** (2026-12-09): Graph, Tags and Types
    stand in the main menu under one entry "Explore" ("Erkunden").
    Determination EZ.
56. **The application is named OKF Viewer; folders in the start
    configuration; a quick start with one path** (2026-12-09): the name
    in the documentation and the initial configuration; folders and their
    bundles can be defined in the start configuration and are described
    with examples; in a clone of the repository a path to a bundle or to
    a folder of bundles is enough, a full configuration stays possible.
    Determinations FA, FB and FC.
57. **"Read now" where the admin looks for it** (2026-12-09): the button
    that reads the sources anew stands on "About this viewer" and on
    "Sources" too, not only on the status page.
110. **The page about the viewer lists every feature, and a language model
    can install it** (2026-12-22). The user asked to bring the info page of
    the web application up to date with all features, and that a language
    model with the link to the application can check the requirements,
    install it locally and, ideally, ask which features to switch on.
116. **The status page shows a build of the index** (2026-12-22). The user
    chose the row "New index" with the time it began over a page without
    it. It stands there only while a build runs.
132. **The installation asks about the configuration in plain words**
    (2026-12-23). The user asked that the agent of `/install.md` also asks
    which settings to set, in simple words, and builds the `.env` from the
    answers.
134. **An anonymous daily counter** (2026-12-23). The user asked whether
    visits of the start page can be tracked. Offered a count per day
    without persons or a "last seen" per account, the user chose only the
    anonymous counter. Decision 104 stays: no record of what someone read.
135. **The version on `/status` is the release and links to it**
    (2026-12-24). The page showed the fixed text 0.1.0 after the release
    0.2.0. The user wants the right version, as a link to the page of the
    release on GitHub.
136. **`/status` shows whether RAG is on and which library it uses**
    (2026-12-24). The user could not see either there.
138. **Both Compose files show every option, commented out where it is
    optional** (2026-12-24). The one for one's own computer named fewer
    than the one for a VPS.

160. **Guests and extensions on one page of the settings** (2026-12-27).
     The user wants the pages "Guests" and "Extensions" of the admin as one
     page "Viewer Configuration", compact: sections that fold, only what
     matters on the page, toggles for the extensions and the rest behind an
     icon "?". Determination LG.
164. **Ratings and related pages can be switched off** (2026-12-27). The
     user wants both as features that the admin switches on and off, like
     the extensions. Determination LJ.
165. **The pictures inside an SVG file can be switched off** (2026-12-27).
     An SVG file opened on its own showed no photo it holds, since the
     policy of `/media` blocked it. The user wants it shown, with a switch
     and a short text on why one may switch it off. Determination LK.
168. **The reader for maps can be switched off** (2026-12-28). The user
     wants the reader as a feature the admin configures. Determination LM.
180. **The welcome page introduces the new features** (2026-12-29). The
    user: the page is out of date and should introduce the new features
    too. Determination LX.
194. **A check against OKF 0.1 and 0.2** (2026-12-31). The user wants the
   viewer to hold bundles, those of 0.3 as well, against 0.1 and 0.2 when
   the admin switches that on, and to name what comes up as information.
195. **Checked against the version of the bundle or always against 0.3**
   (2026-12-31). The user wants the admin to choose which.
199. **How complete a bundle is, only from fields of OKF** (2026-12-31).
   After a test of a bundle with a certification service the user wants the
   viewer to show such levels, but only for the fields OKF names. Accepted
   with it: three bars in place of grades, and no automatic fix, since the
   viewer never writes into a bundle.
203. **Rules as building blocks** (2027-01-01): the rules behind the
    findings become modules with one interface, and new rules come in two
    ways, as code and as pages of the type `OKF-Rule` in a bundle, without
    code. An admin chooses the bundle whose rules hold for the whole library,
    and a bundle may bring rules for itself without an admin. Such rules may
    have the severity `error` and never decide conformance. Built-in rules
    cannot be switched off one by one. The extension `rules` is on from the
    start. Built in four steps: the register, the checks moved into the
    modules, the pages, the shared rules with their settings. Until the third
    step the findings stay exactly as they were.
207. **Images from the internet with a switch** (2027-01-02): an image whose
    address leads to another server was never loaded. Now a switch decides,
    on at first in the desktop app and off on the web. Determination ND.

## Determined by Claude, confirmed

On 2026-12-06:

- **AC. The language** is the cookie `okf-locale` (a year), else
  `Accept-Language`, else English. The German of the application stands
  in `apps/bundle-viewer/src/i18n/de.ts`, which joins `labels-de.ts` as a
  place for German.
- **AD. No path of the server is shown:** `/about` names the basename of
  a directory or zip file and takes the path out of errors and findings.
  Media are served only when the index lists them, with a sandboxing CSP;
  the pages ask search engines not to index them.
- **AE. Browser tests with Playwright 1.63.0 and axe** (WCAG 2.1 AA),
  pinned, with an `overrides` entry for `playwright-core`; on a desktop
  and a phone; in the workflow "Check" after `npm run check`.
- **AF. Two small changes to packages:** `styles.css` of
  `@okfmono/okf-react` takes the backticks of the typography plugin off
  inline code in `.okf-content`; `load.ts` of `@okfmono/okf-sources`
  marks its run-time paths with `turbopackIgnore`.
- **AG. `apps/bundle-viewer`, package `@okfmono/bundle-viewer`,** Next.js
  16 with the App Router, Tailwind CSS 4 and the typography plugin; port
  3382, 3383 for the browser tests. What another application could use
  lies in the packages.
- **AJ. Start page:** folders of the top level, then the bundles in no
  folder; folder pages with the way back and a search in the folder and
  its subfolders; on a page of a bundle the folders it stands in.
- **AK. The addresses:** `/bundles/<slug>` with `/read/<route>` (the
  graph moved to `/graph`, see AS), `/folders/<id>`, `/media/<slug>/<file>`,
  `/folder-image/<id>`, `/api/graph?bundle=`, `/search`, `/about`.

On 2026-12-08, confirmed with decision 47:

- **CF. The application keeps the list of its routes** in
  `src/lib/contract.ts`; a test compares it with its route files. The
  routes of the accounts library stand as `/api/auth/{all}`, GET and
  POST, open.
- **CG. The page of the status** is ported from the earlier application
  as `/status`, for the admin alone through a new permission `status`,
  with the sections Reading, Sources, Findings, Configuration and
  Version, and a link "Status" in the menu of the account.
- **CH. "Read now"** waits for a read that is running, then reads the
  sources again and builds the index anew even when no version changed.
  It is a server action, not a route; `readNowAction()` checks the
  permission itself.
- **CI. The configuration on `/status`** shows the admin the paths of
  the bundle or library file and of the data directory, but of the
  setup token and the secret only whether they are set or where they
  come from, never a value.
- **CJ. The version** is the one of the application (0.1.0) with the
  commit and the time of the build from `OKF_COMMIT` and `OKF_BUILT_AT`,
  which whoever builds sets; without them "not known".
- **DI. The start page opens the bundle only with exactly one bundle and
  no folder**; with a folder the admin has chosen an order, which the
  start page then shows.
- **DJ. The browser tests of the bundle viewer cover reading in detail**
  (`e2e/library.spec.ts`): the root page of a bundle,
  breadcrumb and "Linked from", a deprecated page, the local graph
  widened and in full screen, the search by type, and the language of a
  new visitor.
- **DK. The rename reaches every name of the application** (decision 22):
  the directory, the package, the image `okf-bundle-viewer`, the MCP
  server `okf-bundle-viewer` with the key variable `OKF_BUNDLE_VIEWER_KEY`,
  the name `OKF Bundle Viewer` of the passkeys, the container, the Compose
  project, the service `viewer`, the router of Traefik, the data directory
  `/srv/okf-bundle-viewer`, the backups `okf-bundle-viewer-<time>.tar.gz`,
  and every text that named the application, in the documentation and in
  the interface: the title "OKF Bundle Viewer", "About this viewer",
  "Search all bundles". What names the library it shows stays:
  `library.json`, `OKF_LIBRARY`, the library file and "No library
  configured".

## Determined by Claude, unconfirmed

- **EP. The start page** (decision 47): a search field over every bundle
  right below the title (a form sent by GET to `/search`, with the
  magnifier inside the field and the button "Search"), shown where the
  library holds a bundle; then the folders and the loose bundles as
  compact cards in three columns, each with a square of 48px, the name,
  a line of content and the extent. A folder has no description of its
  own, and none is added: its line names its subfolders and then the
  titles of its bundles, up to three, then "and 2 more". The square shows
  a cover image of the folder or a cover of the bundle, else a symbol;
  the photos of an empty folder and of a stack of pages remain only on
  the tiles of a folder page. The search of the header stays.
- **EZ. The form of "Explore"** (decision 55): wide, a button with a
  chevron opens the three links with their icons as a small list below
  it, closed by a choice, Escape (focus back on the button), a click
  elsewhere or navigating; the button counts as current when one of its
  pages is. On a phone the three links stand under the word "Explore" in
  the open menu, without a further button. The group stands first in the
  menu, where the three links stood.
- **FA. What the name OKF Viewer reaches** (decision 56): every text
  that names the application (`app.title`, the name of the passkeys, the
  description for agents, the handbooks with their titles, `knowledge/`,
  `README.md`, `INSTALL.md`) and the title of `examples/library.json` and
  `library-github.json`. Not renamed, to keep running installations and
  addresses: the directory `apps/bundle-viewer`, the package
  `@okfmono/bundle-viewer`, the image and container `okf-bundle-viewer`,
  the MCP server name, the variable `OKF_BUNDLE_VIEWER_KEY`, the data
  directory on the VPS, and the slugs of the handbooks
  (`henniokf-quickstart`, `henniokf-manual`, `introducing-henniokf`).
  Earlier entries of the logs keep the old names.
- **FF. The landing page** (2026-12-09, asked for as "like the page of
  the earlier application, hooked in the same way"): `/welcome` with the
  stage, a band, three roles (reader, admin, AI agent) linking to `/`,
  `/settings` and `/agents.md`, six chapters (reading, trust, finding,
  sources, agents, layout) with texts from the article, three figures
  (3 roles, 3 variants, 0 changes) and the end. It names the application
  by `app.title`, not by the library. The first visit to `/` leads there
  once (cookie `okf-welcome`, 400 days); the info sign of the header
  leads there in place of `/about`, which moves to the footer. The images
  are the hero and start page photos of the earlier application, the
  tiles of `public/settings/` and two photos of the article as WebP.
- **FG. The intro after blitztext.de** (2026-12-09, asked for by the
  user): the stage takes the pattern of that page (a grid with a wash of
  colour, a pill above the heading, the last line of the heading as a
  gradient, round buttons with icons, a line of facts, an interactive
  window beside it with pills to switch). The window shows the trust
  tier from front matter, the one thing this viewer adds; the examples
  are invented (`human:lena`, `process:link-check`). The photo of the
  stage and the section of figures fell away.
- **IK. `/install.md` and `OKF_EXTENSIONS`** (2026-12-22, unconfirmed).
  Decision 110. The info page is taken to be `/welcome`, where the info
  sign leads; `/about` keeps the state of the library. `/welcome` lists
  every feature in eight groups and shows a sentence to copy, with the
  address of the instance. The instructions stand at `/install.md`
  (`src/lib/install-guide.ts`), open, English, with the way over Node.js
  and `npm run viewer` first, because the image exists for x64 only.
  `/llms.txt`, `/agents.md`, the head of every page and the footer lead
  there. So that the answers of the user can be written down before the
  first start, `OKF_EXTENSIONS` names the extensions that are on until the
  admin switches one, as `OKF_STYLE` does for the look, and
  `npm run viewer` reads `apps/bundle-viewer/.env.local`. The setup token
  is written there without passing through the chat.
- **JW. The questions of `/install.md` and other devices** (2026-12-23,
  unconfirmed). Decision 132. The questions come in three groups, after an
  offer to take the usual settings. Limits, the interval of refreshing, the
  data directory, the captcha and the token of `/sync` are not asked, they
  stand in a table for a user who brings them up. The user writes passwords
  and tokens into the file, the agent only the name of the line. The
  question about other devices needed a repair: the development server
  refuses its scripts to other hosts, so `next.config.ts` hands the hosts of
  `OKF_URL` and `OKF_TRUSTED_ORIGINS` to `allowedDevOrigins`.
- **IY. The settings in five areas** (2026-12-22, the user chose the new
  page over the old one). Decision 115, priority 8. Library, People and access, Appearance, Extensions and
  System, as the plan names them. The featured bundle stands as a card
  among the tiles of the library. The three areas with one page each share
  a row, so that no row stands half empty. Every address stays, the areas
  have ids (`/settings#people`). "Guests" and "Extensions" had borrowed the
  photo of another tile; they show an existing photo of the viewer that no
  other tile here has. The link to the plugin releases stands here too.
- **IZ. What needs attention, and the note of the backup** (2026-12-22,
  unconfirmed). Decision 115, priority 8. The overview reports a failed
  reading, errors of the library file, failed sources, pages past
  `stale_after` and the backup, and nothing else, no findings. Both
  backups write `backup-state.json` into the data directory, because the
  viewer cannot see the directory of the archives. A backup is overdue
  after twice `BACKUP_EVERY_HOURS`. Without the file the overview says that
  no backup has reported and does not count it as a fault, since a local
  instance has none. The file is not part of the archive. A failed second
  copy (`BACKUP_COPY_TO`) counts as a failed run.
- **JY. How the daily counter counts** (2026-12-23, unconfirmed). Decision
  134. The start page and `/welcome` report themselves from the browser
  (`POST /api/visit`), because the server cannot tell an opened page from a
  link fetched ahead: Next.js hides those headers from pages and proxy.
  This also leaves out health checks and most programs. `visits.json` holds
  numbers per day in UTC for 400 days and belongs to the backup. The start
  page is split into guests and accounts, admins among the accounts. A
  first visit is known by the cookie `okf-first`, the same for every
  browser, which lives five minutes and goes only to `/api/visit`. The
  table stands on `/status`, not in the overview of the settings.
- **JZ. Where the version comes from** (2026-12-24, unconfirmed). Decision
  135, replaces CJ in this point. From the Git tag, never from a number in
  the code, so that a release needs no commit of its own. A build after a
  release shows that release and the number of commits since. A build that
  does not know its version says "not known". A release builds `latest`
  again, because the image of its commit was made before the tag.
- **KA. The Compose file for one's own computer follows the one for a VPS**
  (2026-12-24, unconfirmed). The user called it out of date. It takes every
  setting from `.env` and `sources.env` and pulls by default, and
  `OKF_PULL_POLICY=never` keeps an image built there. No backup service,
  since the data lies in a Docker volume.
- **KB. The rows of the semantic search on `/status`** (2026-12-24,
  unconfirmed). Decision 136. RAG is read as the semantic search. It has a
  section of its own below the backup, also when it is off, and then names
  `OKF_EMBEDDING_MODEL`. The library is Transformers.js with the version
  `package.json` of the embeddings pins, and a test compares it with the
  version installed, so that the page loads no library to name it.
  There is still no switch in the interface.
- **KD. How the Compose files show the options** (2026-12-24, unconfirmed).
  Decision 138. One list, word for word the same in both files, and
  `tests/compose.test.ts` compares it with the page "Settings" of the
  manual. Every optional line is commented out in `compose.vps.yml` too,
  where some passed on an empty value before: `.env` and `sources.env`
  reach the viewer through `env_file`, and an empty value under
  `environment` would override them. A variable set only in the shell no
  longer reaches the viewer, unless it is on in the file. The backup and
  Traefik stay in the file for a VPS only.
- **LG. How the page Viewer Configuration is laid out** (2026-12-27,
  unconfirmed). Decision 160. `/settings/viewer` has two sections with their
  former texts, first Guests (`#guests`), then Extensions (`#extensions`).
  The former addresses lead there with a temporary redirect. In German the
  page is called "Viewer-Konfiguration". Its tile and the one of the plugin
  releases stand in the area "Viewer", which was "Extensions". The areas
  from "People and access" on share one grid, two tiles and one per row, so
  that no row stands half empty while the tile of the releases is there. The
  contract of the layouts has the place `settings-viewer` in place of
  `settings-extensions` and none for the guests, whose pictures in Cortex
  and Rhino are gone. The files `access.json` and `extensions.json` and the
  permissions stay as they are. Both sections start open and say how many
  switches are on. The guests have the same toggles as the extensions. "?"
  opens the explanation below its row, not in a window, so that it covers
  nothing and works on a phone. What an extension reads and the link to the
  plugin releases stand there too. The browser does not remember what is
  folded.
- **LJ. How ratings and related pages are switched** (2026-12-27,
  unconfirmed). Decision 164. Both are on by default and stand last in the
  section "Extensions" of `/settings/viewer`. They are features of the
  application (`FEATURE_IDS`), not entries of the register in
  `@okfmono/okf`, since they read nothing from a bundle and the index need
  not be built anew. They share `extensions.json` and `OKF_EXTENSIONS`, so
  an installation that already names a list there, and whose admin never
  switched anything, has both off after an update. Ratings off
  also takes away `/favorites` and its entry in the header, and
  no rating is accepted. The stored ones stay. Related pages off also takes
  the field `related` from `read_page`. The search by meaning stays.
- **LK. How the pictures inside an SVG file are switched** (2026-12-27,
  unconfirmed). Decision 165. The feature `svg-images` is on by default and
  adds `img-src data:` to the policy of an SVG file at `/media`. Scripts and
  every address stay blocked in both cases. Since a browser keeps the policy
  with the file, an SVG is no longer kept for a year: the browser asks
  each time, and an `ETag` with the policy in it spares the download.
- **LM. How the reader for maps is switched** (2026-12-28, unconfirmed).
  Decision 168. The feature `reader` is on by default and needs the
  extension `maps` as well. While it is off, both links into the reader are
  gone and its address answers 404. The maps stay as contents.
- **LX. Which new features have a chapter on the welcome page** (2026-12-29,
  unconfirmed). Decision 180. Maps with their reader and the two converters
  get a chapter each, since they change how a reader goes through a bundle
  and what can become one. Everything else since 2026-12-22 stands in the
  list of every feature, the layout per folder and bundle in the chapter on
  layouts as well. The search by meaning moved from the agents to "Finding",
  since readers have it too. The pictures were made with Magnific in the
  style of each layout. Playground shows those of OKF, as before.
- **MM. How a bundle is held against OKF 0.1 and 0.2** (2026-12-31,
  unconfirmed). Decision 194. One switch, `older-versions`, for both
  versions, off at first, since most libraries need no such check; the file
  `extensions.json` names what is off at first in a list `on`.
  The notes are no findings: they stand in a section of their own on the page
  of the findings of a bundle and count neither there nor on `/status`, and
  MCP and `check-bundle` do not name them. They are computed from the index
  when the page is shown. The rules come from the texts of 0.1 and 0.2, read
  strictly, one note per rule with all its files. A bundle is not held
  against a version later than the one it declares. Left out is that the
  examples of 0.2 wrote bare paths from the bundle root, since its text
  allows relative paths as well.
- **MN. What the check against the declared version changes** (2026-12-31,
  unconfirmed). Decision 195. The switch `declared-version` is off at first,
  so everything stays as it was. A bundle without a version or with an
  unknown one is checked against 0.3 either way. The pages are read the same
  in both cases; only the findings differ, and the index holds them, so a
  switch builds it anew. 0.1 and 0.2 get two codes of their own and lose the
  three whose rules came with 0.3 and change nothing a page shows. Findings
  that say what the viewer ignores, such as an outdated review, stay. The
  labels and MCP (`checkedAgainst`) name the version. `check-bundle` stays
  with 0.3.
- **MR. How the completeness of a bundle is counted** (2026-12-31,
  unconfirmed). Decision 199. Always shown on the page of the findings,
  without a switch, and apart from the findings, since OKF lets every one of
  these keys be absent. Not in MCP, on `/status` or in `check-bundle`.
  Every concept counts, maps and other extension types too, except
  deprecated ones. A review by a process counts, since the trust tier
  already tells it from one by a person. A missing `stale_after` or `status`
  is no gap: OKF says not to invent a review date and reads a missing status
  as `stable`. A title the reader takes from the file name is a gap. The
  percentage is rounded down, so that 100 means every concept.
- **MV. How the register of the rules is cut** (2027-01-01, unconfirmed).
  Decision 203, step 1. `packages/okf/src/rules/` has a module per topic. The
  rules of the profile and of the sources stand there too, although other
  packages check them, so that the list of codes stays closed and TypeScript
  knows every one. `at` names when a module is checked; the checks
  themselves stay where they were until step 2. `replaces` says which code a
  rule stands in for under OKF 0.1 and 0.2. The labels move from the two label
  sets into the rules, so German stands in the reading core as well.
- **MW. Why the checks stand apart from the rules** (2027-01-01,
  unconfirmed). Decision 203, step 2. A check has a file of its own in
  `checks/`, since the rules carry the labels, which reach the browser, and
  the checks need the parser. The interface `BundleReader` is gone: a check
  may give back what it read, such as the maps, so the profile and the
  extensions have the same form as every other check. `links` also reports
  `path-outside` and `path-hidden`, which belong to the module `paths`.
  The rules across bundles, of the time and of the sources stay where they
  were, outside the reader. Findings on the same line of a file can come in
  another order over MCP, whose list sorts only by file and line.
- **ND. How images from other servers are loaded** (2027-01-02, unconfirmed).
  Decision 207. The feature `web-images` stands last in the list. The
  reader's browser fetches the image, without a referrer; the viewer is no
  proxy for it, since it would then fetch any address a bundle names. Only
  `http`, `https` and `//host`, the last always over `https`. The size is not
  known before, so such an image is never an icon and the page may move while
  it loads. The print view and its PDF show it, with `img-src` opened only
  while the switch is on. An e-book keeps the description, since it holds its
  images itself. MCP still does not name such images.
