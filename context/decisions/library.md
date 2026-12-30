# Decisions: The library

Decisions and determinations on sources, folders, the library file and its seed, reading anew.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

On 2026-12-06:

5. **Sources of bundles, for several applications.** A package knows five
   ways to hold bundles: a directory that is one bundle, a zip file that is
   one bundle, a Git repository (GitHub, Gitea or any other host) that is
   one bundle, a directory with several bundles and a Git repository with
   several bundles.
26. **The bundle `knowledge/` is shown in the library under Knowledge**
    (2026-12-08). Determination DP.
27. **The instance loads its bundles from GitHub** (2026-12-08): a seed
    with Git sources, the token set by the user in the Docker Manager;
    the instance on the VPS changed to it. Determination DQ.
35. **Three bundles in the folder Knowledge** (2026-12-08): HenniOKFMono
    (the bundle `knowledge/`), HenniOKFQuickstart (installing, purpose and
    use, and the basics of OKF, for people with little IT know-how, in the
    style of a book "for Dummies") and HenniOKFManual (the use for every
    role: admin, user, guest, language model; a quick installation and one
    with Docker). Determination ED.
36. **Determination ED confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
113. **A folder has an optional description and image in `library.json`**
    (2026-12-22), as the user asked. The library file knew both fields
    already. Determination IN.
144. **OKF is an interface: every producer can be a source** (2026-12-25).
    Whoever turns its own format into OKF makes it readable in the viewer.
    Directory, zip file and Git repository are the first three examples; a
    web service follows, which names its bundles with a version and
    delivers each as a zip file or as a directory. Its new bundles are seen
    by the admin only at first. A viewer on a VPS gets the notes of a
    computer at home through a Git repository or a web server, without an
    upload into the viewer. A converter for Obsidian in `apps/` is the
    example, on a framework that further converters share. Built in steps;
    the first is determination KL, the second KM, the third KN,
    the fourth KP.
145. **A JSON file in a vault of Obsidian sets its conversion** (2026-12-26).
    It stands at the root of the vault and names the mapping of types (one
    not named stays), the type of a note without one (`Concept` by
    default), the type by folder, the property with the last change (the
    time of the file by default), the folders left out, the notes that
    become maps (by folder, type or path), and whether all notes are
    converted or only marked ones, where a folder can be the mark. All
    properties of a note stand under `x-origin-properties`. Determination KR.
146. **The file of a vault sets description, provenance and the `index.md`
    too** (2026-12-26). It names what the description is and how the fields
    of the provenance are filled. An `index.md` is made where there is none.
    One of the vault that has properties becomes a page of another name,
    with a property that tells later what it was; its name can be set. One
    setting gives all these pages one type, such as `OKF-Map`. Determination KS.
147. **The order of a map comes from its links** (2026-12-26). A note of a
    vault that is a map becomes one as it is written, and the links on the
    page give the order. The viewer no longer reads the first list only,
    and it shows the headings between the lists. Determination KT.
148. **A link stays in the map it is read in** (2026-12-26). The rules for
    maps hold for every map, be it one nested list or a text with several
    lists: it sets the order of reading. A link to a page the map holds
    leads to its place in the map. Only a link to another page leaves it.
    Determination KU.
149. **A converter for tables in CSV files** (2026-12-26). It stands on the
    framework like that for Obsidian, with a JSON file for the mapping of
    the columns. The example is the software list of a company, in English,
    in the repository of the examples. Each row becomes a page, the category
    its folder and a group in a map, the owner and the date of the review its
    provenance, and a retired tool is deprecated with a link to its successor.
    Determination KV.
154. **A converter reads one folder and one branch of a repository**
    (2026-12-26). The user wanted the converters to reach a path in a GitHub
    repository, and said yes to `--source-path`, an option for the branch of
    the source, both in the framework for every converter and in the guide.
155. **The page of the sources is a short list** (2026-12-27). The user
    found it too coarse and wanted two lines for each source, the details on
    a click, and two buttons below for a new Git source and a new web
    service, whose fields show only after the click.

## Determined by Claude, confirmed

On 2026-12-06:

- **H. A package of its own, `@okfmono/okf-sources`,** beside
  `@okfmono/okf-index` on top of `@okfmono/okf`. It does not import the
  index: a `SourceBundle` has the shape of a `BundleLocation`, and
  `bundleRootOf()` serves as `bundleRoot` of the index configuration.
- **I. The layout is named, not guessed.** A directory or repository says
  `layout: "bundle"` or `"collection"`; a zip file is always one bundle.
  In a collection every subdirectory with a Markdown file is a bundle
  (`subBundles()` of `@okfmono/okf/bundle`).
- **J. The list of sources** is JSON with the fields of each kind (`id`,
  `kind`, `layout`, `directory`, `file`, `url`, `ref`, `path`,
  `tokenVariable`); a field of another kind makes an entry invalid. At most
  100 sources. Relative paths resolve from `base`, which the application
  gives. The prefix of token variables is `OKF_SOURCE_` by default and set
  by the application.
- **K. Git as before:** the program `git` over HTTP(S), shallow, without
  the configuration of the computer, the token only as a header; the
  schemes can be widened by the application (the tests use `file:`). One
  fetch stops after 5 minutes.
- **L. Zip files are local files**, read with `yauzl`. A zip that holds
  everything in one folder has its bundle in that folder; symbolic links
  and `__MACOSX/` are left out, encrypted entries refused; at most 20 000
  entries and 512 MB unpacked. Downloading a zip file is the
  application's.
- **M. The storage belongs to the package.** One subdirectory per Git or
  zip source with `state-<hash>/` and `state.json`; a bundle's location
  starts with its state. `cleanUpStorage()` removes everything else in the
  storage, so it holds nothing of the application.
- **N. Findings of sources** carry the source id as scope: `source-fetch`
  when fetching, unpacking or reading fails (the last state stays),
  `source-empty` when a source has no bundle.
- **S. `SourceList` names a token variable and says whether it is set**,
  which the application tells it with `tokenSet`; the value never reaches
  the component. The error of a source stays English (`lang="en"`), as does
  the text of a finding.
- **AH. One library file** names everything: `OKF_LIBRARY` points to a
  JSON object with `title`, `sources` (the list of `@okfmono/okf-sources`)
  and `folders`. Relative paths count from the folder of the file. Tokens
  stay in variables `OKF_SOURCE_*`. `OKF_DATA` as before;
  `OKF_REFRESH_SECONDS` (60 by default, at least 5) because Git sources
  should not be asked every few seconds.
- **AI. Folders come from the library file**, not from a page of
  administration, since the application has no accounts: id, name,
  parent, image, bundle slugs; at most three levels and 200 folders, names
  unique among siblings; faulty ones are left out and named. A bundle may
  stand in several folders or none.
- **AL. Images of tiles:** a folder shows its own image (JPEG, PNG or WebP
  by its first bytes, at most 10 MB) or `folder.webp`; a bundle its cover
  or `bundle.webp`. Both photos lie in `public/illustrations/` of the
  application, not in a package.
- **AM. A change of folders or title needs no new index;** only a change
  of the sources or their versions builds one. When the library file
  cannot be read, the last state stays and the page about the library
  says why.

Confirmed with decision 36 (2026-12-08):

- **ED. The three bundles of the folder Knowledge** (decision 35): the
  two new bundles lie in `manuals/henniokf-quickstart/` and
  `manuals/henniokf-manual/`, read by one source `manuals` with the
  layout collection in `examples/library.json` (directory) and
  `examples/library-github.json` (Git, path `manuals`, token
  `OKF_SOURCE_OKFMONO`); the image copies `manuals/`, and the workflow
  "Sync" watches it. `knowledge/` keeps its slug and is titled
  HenniOKFMono. Both are English, as every file of the repository. The
  style "for Dummies" comes from short boxes Tip, Remember, Warning and
  Technical stuff, without the brand. The quick installation runs from
  the source code on port 3382; the one with Docker covers `docker run`
  on one's own computer, Compose with Traefik on a VPS, and the Docker
  Manager of Hostinger. The tiles of the folder stand in the order of
  their titles. The text of the role agent names commenting too.
  `tests/knowledge.test.ts` checks all three bundles.

On 2026-12-08, confirmed with decision 44:

- **EH. A broken library file and the state of the sources** (from a
  review, 2026-12-08): a library file that is not JSON, no object, or
  has no list `sources` cannot be taken; the last state stays with the
  reason, the index and the fetched sources are not touched, and before
  any state the library is empty. `"sources": []` is a library without
  sources; a faulty entry is still left out alone. The answer of
  `POST /sync` adds `sources`, each with `id` and `state`: `read`,
  `cached` (fetching failed, the last fetched state was read) or `failed`
  (nothing to read); the status stays 200, and the reason stands on
  `/status`, not in the answer.

On 2026-12-08, confirmed with decision 47:

- **CK. The library lies in the data directory** as one file,
  `library.json`, in the format of the library file, instead of separate
  files for sources and folders: the library file of `OKF_LIBRARY` seeds
  it on the first reading, with its relative paths made absolute against
  its folder, and is not read again while the copy exists. `OKF_LIBRARY`
  is required only while the copy does not exist.
- **CL. The admin creates and changes only Git sources** on
  `/settings/sources`; a directory or a zip file names a path on the
  server and can only be deleted there. A change writes only the list
  `sources` and keeps every other field as it stands; while that list has
  an error, nothing is written. The next request reads the library again
  (the earlier application waited for the next sync).
- **CM. A new permission `sources`**, for the admin, guards the page and
  its actions; the menu of the account shows the page through a new
  property `adminLinks`.
- **CN. `POST /sync`** is ported into the bundle viewer, through
  `syncRoute()` of `@okfmono/okf-next`, with the instance token
  `OKF_SYNC_TOKEN`; a session needs the permission `status` (the earlier
  application had a permission `sync` of its own) and the own address. It
  reads as "Read now" does, waiting for a reading that runs instead of
  answering 409, and answers 500 without the reason of a failure.
- **CO. The status page** names the instance token as set or not set, and
  in the library the seed beside `library.json`.
- **CP. The id of a new folder comes from its name** through
  `slugify()`, with `-2`, `-3` … when it is taken, and never changes; the
  earlier application numbered its folders.
- **CQ. A change of the folders keeps faulty entries** as they stand and
  is refused only when it would add a fault the list did not have; the
  reason stays English beside "That did not work.", as with the sources,
  instead of a translated reason per case.
- **CR. An uploaded cover image** lies in `folder-images/` of the data
  directory as `<id>-<time>.<extension>`, and the folder names it with its
  absolute path; only such a file is ever deleted. A server action takes
  up to 11 MB.
- **CS. A new permission `folders`**, for the admin, guards the pages and
  actions; the menu of the account links them beside the sources.
- **DB. A new instance starts with an empty library**
  (`docker/library.json`, without a title, so the header shows the name
  of the application); the example bundles lie in
  the image and are chosen with `OKF_LIBRARY=/app/examples/library.json`.
- **DG. `OKF_BUNDLE` comes before `OKF_LIBRARY`** (decision 21): the
  image sets `OKF_LIBRARY` by default, so one bundle named for a container
  must win. Both seed only a data directory without `library.json`.
- **DH. The source of `OKF_BUNDLE` has the id `bundle`**: a zip source
  for a file ending in `.zip`, otherwise a directory source with the
  layout `bundle`.
- **DP. How the bundle of the repository comes into the library**
  (decision 26): `examples/knowledge` is a symbolic link to
  `../knowledge`; the source `examples` of `examples/library.json` is a
  collection and follows a link to a directory, so the bundle has the slug
  `knowledge` without a source of its own. `examples/library.json` gains
  the folder `knowledge` named "Knowledge". The image copies `knowledge/`
  to `/app/knowledge`, where the link of `/app/examples/knowledge` points.
  An instance whose `library.json` was seeded earlier shows the bundle at
  once, outside every folder; the folder the admin creates at
  `/settings/folders`, since a seed is read only once.
- **DQ. The library from GitHub** (decision 27): `examples/library-github.json`
  with two Git sources of the repository, `main`: `examples` (path
  `examples`, collection) and `knowledge` (path `knowledge`, bundle), both
  with the token variable `OKF_SOURCE_OKFMONO`, and the folders of
  `examples/library.json`. DP changes: the link `examples/knowledge` is
  gone; `examples/library.json` names `../knowledge` as a second
  directory source. `docker/compose.vps.yml` reads `.env` beside it as a
  second `env_file`, since the Docker Manager keeps the environment of a
  project there and passes nothing else to the container; this passes
  every variable of the project to the container. On the VPS the
  directory source of `library.json` was replaced by the two Git sources
  with a short helper container, the folders kept. hPanel did not save
  the variable in the environment of the project, so the user wrote the
  token with the browser terminal into `sources.env` beside the Compose
  file (`/docker/okf-bundle-viewer/`); a helper container checked read
  access with `git ls-remote` before the switch.

## Determined by Claude, unconfirmed

- **FB. Folders as an outline** (decision 56): folders were already part
  of the library file as a flat list with `parent`; it may now also hold
  subfolders in `folders` and leave out `id`, which comes from the name as
  on `/settings/folders`. The outline is made flat when the library is
  seeded, so the admin keeps changing a flat list. No folder takes "every
  bundle of a source", because the slugs of a Git source are not known
  before it is fetched.
- **FC. One path for the quick start** (decision 56): `OKF_BUNDLE` takes a
  directory of bundles as well (a directory with an `index.md` at its top,
  or without a subdirectory holding Markdown, is one bundle; else a
  collection), and `npm run viewer -- <path>` sets it, or `OKF_LIBRARY`
  for a `*.json` file, from the directory it is called in, and makes and
  prints a setup token when none is set. The data directory notes its
  seed in `library-seed.json`; another seed seeds the library anew and
  keeps the old one as `library.previous.json`, so that switching paths
  works without deleting `.data`. A copy without the note, such as the
  one on a running VPS, is never replaced.
- **GK. Saving a layout and the title of the library** (the user asked
  for both on 2026-12-12; the details are Claude's): "Save" sends the
  name and the identifier of the custom variant that applies and goes
  back to the choice like before. "Save as new layout" refuses a name
  whose identifier belongs to a shipped or an existing custom variant,
  so it never writes over one; it starts with an empty name. The title
  of the library is set on `/settings/folders`, because only that page
  writes `library.json` besides the sources. An empty title removes the
  field, and the name of the application applies. The title of the
  stored copy is not changed by a migration: an admin changes it.
- **IN. The description of a folder in the settings** (2026-12-22,
  unconfirmed). Decision 113. Up to 240 characters on one line, set at
  `/settings/folders/<id>` and removed when it is left empty. Without a
  description the tile names what is inside, as before (EP said a folder
  has none, which no longer holds).
- **KL. The contract of a kind of source** (2026-12-25, unconfirmed).
  Decision 144, its first step. A kind consists of rules (`KINDS` in
  `source.ts`: the fields, the check of an entry, where it lies, whether its
  states are stored, its token variable) and a reader (`contract.ts`:
  `root`, `bundleName`, `read`, `last`), one module each. `load.ts` and the
  application ask the contract instead of the kind; only the fields of Git
  itself (ref, path, commit) are still asked for by kind. Rules and readers
  are apart so that a component can ask a source without Node's `fs`.
  A version per bundle comes with the web service, the first kind that
  needs it.
- **KM. The web service as a source** (2026-12-25, unconfirmed). Decision
  144, its second step. The kind `service` has an address and a token
  variable. The storage keeps one state per bundle, so `Delivery` and
  `SourceResult` name `states` instead of one `state`, and `error` may
  stand beside bundles that arrived. A list that breaks a rule is refused
  as a whole; a bundle that fails keeps its last state. A version counts
  only at the address it came from. Files whose SHA-256 the last state
  holds are copied, not fetched. It fetches with `node:http`, not `fetch`,
  which Next.js replaces by one that caches; no redirect is followed. The
  limits: 100 bundles, 2 GB for all, 1 MB and 10 seconds for the list, 16 MB
  for a list of files, and those of a zip file per bundle. `holdBack()` of
  `bundle-visibility.ts` writes the level `admin` for a new bundle before
  it stands in the index, also when the installation is not strict.
  `loadLibrary()` takes the hidden bundles out of the sources too, for
  every kind, since `/about` named them to guests. There a reader learns of
  a failed service only that it failed, because the reason may name a
  hidden bundle.
- **KN. The framework for converters** (2026-12-25, unconfirmed). Decision
  144, its third step, `@okfmono/okf-producer`. A converter is a function
  from the files of a source to the files of bundles; it does not know
  whether it is served or published. The version of a bundle is a hash of
  the name and version of the converter and of all paths and contents, so a
  deletion and a better converter count, and the time does not. No bundle
  at all is an error, so that a missing folder never empties a target. A
  Git source is fetched with its history, because only that names the time
  a file changed. `serve` listens on this computer only, unless a token is
  set; asking for the list looks at the source; three versions stay
  available; without a fresh result the answer is 503, on which the viewer
  keeps its state. `publish` owns one folder of the target, named by the
  hidden file `.okf-producer.json`, stops at a file it did not write,
  commits only a change and never forces a push. Tokens stand in the
  environment, never on the command line. A `git@` address is refused.
  `npm run check-source` reads a service as the viewer does, twice, and
  compares versions and contents; it shares `checkSources()` with
  `check-bundle`. The writer of zip files moved to `@okfmono/okf`, since
  the framework must not import the plugins. On `/about` only an admin
  learns which bundles a folder names that are not in the library: to a
  reader a hidden one would stand there by name.
- **KP. How a vault of Obsidian becomes a bundle** (2026-12-25,
  unconfirmed). Decision 144, its fourth step, `apps/obsidian-okf`. One
  vault is one bundle; `--id` and `--title` name it, which every converter
  of one bundle can use. What Obsidian adds is replaced in place, the rest
  of a text stays byte for byte. The title is the property `title`, else
  the name of the note. A key of OKF counts only in the shape OKF asks for,
  every other property became `x-obsidian-...` until decision 145. An embedded note that
  stands alone becomes an embed of the viewer, more than the spec asked
  for. What a reader of Obsidian does not see stays out: comments, notes
  with `publish: false`, and attachments that no published note links. No
  author is named without `--author`. The concept id stands in the flat
  property `okf-id`, since Obsidian edits no nested ones; the command
  `ids` writes it, only with `--write`, keeps the time of the file, and
  gives a copy an id of its own.
- **KR. How the file of a vault is read** (2026-12-26, unconfirmed).
  Decision 145. The file is `obsidian-okf.json`, visible, since hidden
  files of a source are not read. All notes are converted unless it says
  `marked`. A map comes before the type of the note, that before its
  innermost folder, that before the default. The time of the last change is
  `generated.at`, since `timestamp` is a legacy key in OKF 0.3. It needs an
  actor, so the converter names itself without `--author`, which replaces
  that part of KP. A date without a zone is UTC, so that every computer
  gives the same bundle. The key for other names of types is `types.rename`,
  not `map`, which would be taken for the maps. A mistake in the file ends the conversion, because
  a misspelled `exclude` would publish what it should keep out; a place
  that does not exist is only a message. Keys with `x-` stay in the front
  matter beside `x-origin-properties`, since extensions read them there. The
  text of a map stays as it is in the vault (decision 147). The
  command `ids` follows the file too.
- **MD. When the converter for Obsidian doubts a review** (2026-12-30,
  unconfirmed). The example of `modified` names no date of creation any more,
  since a review would go on counting for a rewritten text. One message names
  the notes, five at most, whose review counts by the properties although the
  file changed on a later day in UTC. The day of the review is left out, because
  writing the review changes the file. It is a message and changes no date: a
  copied vault or a commit without a change of the text gives a file a new
  time as well.
- **ME. The last change of a row in the examples of tables** (2026-12-30,
  unconfirmed). The user wanted the examples corrected too. They named the
  column of the review as `modified`, so that a review always counted. Each
  table has a column of its own for the last change now, and in each at least
  one row changed after its review, to show that the review lapses.
- **KT. Which links of a map count** (2026-12-26, unconfirmed). Decision
  147, in `packages/okf/src/maps.ts`, for every bundle. All lists at the top
  level that link something of the bundle follow each other. An entry that
  begins with a link is that page, as before; one that begins with other
  text stands for each link in it. Links in the text count only when no list
  links anything, so that an introduction does not disturb the order. Groups
  are entries without a page, as folders without `index.md` already are, so
  the contents, the breadcrumb and MCP show them without a change. They come
  from headings, from paragraphs that are bold as a whole, from items with
  only text above nested links, and from text with a colon before links. A
  single heading over everything is no group, so that the maps of
  `examples/` stay as they were. This replaces the first list of FE. The version of the index rises, so that existing maps are read anew.
- **KU. Which links stay in a map** (2026-12-26, unconfirmed). Decision 148.
  `readAlong()` of `@okfmono/okf-index/view` puts `?map=` on the address of
  each page the map holds, so the links of the text, the embeds, the hazards,
  the related pages and the details follow at once. The graph and the search
  do not. The page of a map leads into that map, while its own contents show
  the folders. A map named in the address of a page it does not hold is
  ignored.
- **KS. An `index.md` of a vault, and its provenance** (2026-12-26,
  unconfirmed). Decision 146. An `index.md` without properties stays the
  index, keeps its text and gets the links it lacks. This replaces the part
  of KP in which every `index.md` became a page. The property is
  `x-origin-index: true` by default and must start with `x-`, since any
  other key is a finding. A type stands in the file as
  OKF spells it, so a map is `OKF-Map`, without a short form (the user, the
  same day). `index.type` comes
  before the type of the note. Its description
  stands beside its folder in the list above, and that of the root for the
  bundle. An index gets no concept id. In the provenance nothing is guessed:
  a name becomes an actor only through `actors`, a review without a date and
  a status without a place in OKF are left out with a message, and a
  successor counts only with `deprecated`. A key the note already has in the
  form of OKF comes before the configuration.
- **KV. How a table becomes a bundle** (2026-12-26, unconfirmed). Decision
  149, `apps/csv-okf`. A source is a folder with the table and `csv-okf.json`,
  because the framework opens folders and repositories. One table is one
  bundle. The keys are those of `obsidian-okf.json` where they mean the same,
  with columns in place of properties, and the cells of a row stand under
  `x-origin-properties` too. A column the table lacks ends the conversion. A
  cell with several values is split only in columns for links, tags, actors
  and sources. A row with more cells than columns is left out, since a
  missing quote moves its values. The text of a page is Markdown, every other
  cell plain text. A page is named by its title, so that a new row moves no
  other page. Dates are ISO only, since 03/04/2026 has two readings. The
  reader of CSV is of its own, about a hundred lines, without a new
  dependency. The small validators of the two configurations are written
  twice until a third converter needs them.
- **LA. How a folder of a repository becomes the source of a converter**
  (2026-12-26, unconfirmed). Decision 154. The options are `--source-path` and
  `--source-branch`, since `--path` and `--branch` belong to the target. The
  second takes a tag too. The path is the root for everything: the name of the
  source, its configuration, `--exclude`. It works for a folder on the
  computer as well. The last commit that changed the path is the version of
  the source, so a commit elsewhere converts nothing. The whole history is
  still fetched, but only what is new since the last look. The Compose
  files keep their two services with a mounted folder, a repository is a
  service of one's own in `compose.override.yml`.
- **LB. How the page of the sources is laid out** (2026-12-27, unconfirmed).
  Decision 155. The two lines are the name with the kind, and the address or
  path. The first ends with the number of bundles, or with the problem in red
  (reading failed, token not set). The details show what was read above the
  form, and several can be open. An open form for a new source takes the place
  of the two buttons, so that a click on the other one loses no input. It
  closes after a success, and the new source stands in the list. The answers
  say only "Saved." and "Deleted.", because the action already read the
  library again.
