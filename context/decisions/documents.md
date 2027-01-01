# Decisions: Documentation and examples

Decisions and determinations on the bundles of `manuals/`, articles, screenshots, example and faulty bundles.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

40. **Screenshots in the handbooks** (2026-12-08), many of them, taken
    automatically. Determination EG.
41. **Determinations EF and EG confirmed** (2026-12-08), as they stand
    below under "Determined by Claude, confirmed".
53. **A variant of the espresso machine** (2026-12-08): a further example
    bundle `examples/fina-s2`, the description of a variant of the
    machine of `fina-s1`, with most concepts the same; it does not use
    the Structured Concept Profile yet. Determination EW.
58. **The espresso machines with the profile** (2026-12-09): copies of
    `fina-s1` and `fina-s2` that use the OKF Structured Concept Profile.
    A page that says the same in both manuals carries the same concept
    id and revision in both; a page whose content differs for the Fina
    S2 is a concept of its own with an id of its own. Determination FD.
66. **Sample folders with faulty bundles** (2026-12-10): the folder
    Machines of the example libraries is named OKF Samples, a new folder
    SCP Samples holds the two espresso machines with the profile, and
    both folders gain bundles that break the rules on purpose, so that
    the checks and findings can be tried in the viewer. Determination FR.
70. **German translations of the espresso machines with the profile**
    (2026-12-10): the two correct bundles with the profile,
    `fina-s1-scp` and `fina-s2-scp`, get a German translation, as
    parallel bundles `fina-s1-scp-de` and `fina-s2-scp-de` (not as pages
    in the same bundle). They lie in the folder SCP Samples. Example
    bundles may so hold German text. Determination FV.
71. **The four correct bundles with the profile in one bundle**
    (2026-12-10): `fina-s1-scp`, `fina-s2-scp`, `fina-s1-scp-de` and
    `fina-s2-scp-de` are united in one bundle, with one map for each
    former bundle. It lies in the folder SCP Samples. The faulty bundles
    stay out. Determination FW.
74. **A series of articles, the documentation after the rebuild**
    (2026-12-11): a further article on the rebuild of decision 73 is the
    second part of the series in `introducing-henniokf`, the article on
    the profile the third, with many more screenshots than before. The
    documentation follows the rebuild. Determination GC.
100. **The documentation as two bundles** (2026-12-19). The user: the
    bundle `knowledge/` goes, and AGENTS.md no longer points to it. The
    rest of the documentation becomes two bundles in the style of Medium.
    `manuals/introducing-okf-viewer`, "Introducing the OKF Viewer", holds
    two articles, how the viewer came from Obsidian vaults and OKF 0.2,
    and MCP with the search by meaning, with detail pages only for the
    features they name. `manuals/okf-viewer-documentation`, "OKF Viewer
    Documentation", starts with Getting started and the installation,
    then has a folder each for guests, signed-in users, agents and
    admins, and the guide for publishers. The quickstart, the manual,
    the guide for publishers, the former articles and the four drafts for
    Medium are removed. The two specifications stay bundles of their own.
    The new bundle ids may break old links. The photos are generated anew
    with Magnific. The library on the VPS follows.
101. **The faulty bundles in `faulty-examples/`** (2026-12-19). The user
    asked for a directory of their own. `examples/faulty/` would be read
    as one broken bundle, because a collection makes a bundle of every
    subfolder with Markdown. The user chose `faulty-examples/` beside
    `examples/`, a source of its own with the folder Faulty bundles.
102. **A third article and a word of thanks** (2026-12-19). The user: the
    articles of `introducing-okf-viewer` end by turning to the reader and
    thanking them for their time. A third article describes the roles,
    the user management and the visibility of bundles. It comes with the
    detail pages `roles-and-accounts.md` and `visibility.md`.
103. **A series of five articles** (2026-12-19). The user: the articles
    of `introducing-okf-viewer` become a series of five for a large
    audience on Medium. The parts build on each other and can each be
    read alone. Each part thanks the reader and teases the next one. The
    last part looks ahead at ideas the user is thinking about, a desktop
    version with Electron, a kind of LLM wiki fed with the bundles, and
    an agent that writes new revisions of bundles and concepts from the
    comments. Screenshots, images and infographics go with them.
106. **The espresso machine bundles are reviewed** (2026-12-20). The user:
    "setze die Kaffeemaschinen Beispiel Concepts auf geprüft durch mich.
    Nimm als Datum den 15.12." Every page with front matter of the seven
    bundles `fina-*` carries a `verified` event of the user dated
    2026-12-15, so the viewer shows them as Human-reviewed. Determination IE.
129. **Building with an agent in the tutorial** (2026-12-23). The user: the
    bundle "Build your own OKF app" gets one or two steps more, which show
    how to build an application with an agent. Determination JS.
141. **A bundle on changing the viewer in its code** (2026-12-25). The
    user asked for the bundle "Enhance OKF Viewer" on how to adapt the viewer
    programmatically. Its first section, "Create an individual layout",
    describes how to make a layout by hand and with AI. Determination KI.
143. **A gallery of famous paintings** (2026-12-25). The user asked for the
    bundle "My Virtual Gallery" in English, with the most famous paintings
    since 1500, their painters, museums and styles, free images on the pages
    and at least two maps, the history of painting and paintings as an
    investment. Determination KK.
150. **An article on OKF as a contract** (2026-12-26). The user: after "One
    Bundle Was Never Going to Be Enough" comes a new article on OKF as a
    contract between producer and consumer. OKF need not be the format
    people write in, a converter is enough. It uses the CSV file and the
    Obsidian vault as examples, names their advantages, the complexity of
    Obsidian and the JSON file, says that this is a first version without
    Canvas and dynamic lists, and shows useful applications. Detail pages
    go with it. Determination KW.
153. **The guide to knowledge sources serves admins and developers**
    (2026-12-26). The user: the bundle "Connect Your Knowledge Sources"
    shows an admin how to bring in an existing converter and a developer how
    to write one, with "OKF as an interface" as the introduction. Docker
    belongs into both parts. Determination KZ.
171. **The documentation as three manuals over the same pages**
   (2026-12-28). The user wants the documentation rebuilt as an admin
   handbook with the installation, a user manual and a short guide for the
   start, and as much as possible described only once. One bundle,
   `okf-viewer-documentation`, with a map for each manual, by an outline
   the user saw first. The documentation for developers becomes a bundle of
   its own in a later step. Replaces the grouping by role of decision 100.
179. **The documentation for developers as one handbook**
   (2026-12-28). The user wants the bundle for developers before version
   0.4.0 and approved its outline. `developer-handbook` takes in the bundles
   `enhance-okf-viewer`, `okf-ui-components` and `build-your-own-okf-app` and
   the part for developers of `connect-knowledge-sources`. The part for admins
   of the last one moves into the Admin Handbook. The four bundles are gone,
   and their pages have new addresses without a redirect. The specifications
   and the series of articles stay bundles of their own. Replaces the
   separate bundles of the decisions 141 and 153. Determination LV.
198. **An article on maps** (2026-12-31). The user: after "OKF Is a
    Contract. You Don't Have to Write in It." comes a chapter that explains
    the map with My Virtual Gallery as its example. The index reaches every
    concept, a map adds another order of reading. It names the advantages,
    the reader, the e-book and the PDF, reads well and has a title that
    draws readers. Determination MQ.
201. **An entry point with what is new** (2027-01-01). The user wants a bundle
    "Welcome to the OKF Viewer" as the new entry point for users, admins and
    developers. It explains OKF and SCP to a layperson, links to the
    documentation on okfviewer.henrietteeinstein.cloud with short
    descriptions, and has a page "What's new" with the releases and their
    features. The user approved the proposal, also that the bundle stands in
    focus on the start page of the public viewer in place of the map Up and
    Running. This is the one place in `manuals/` with the name of a host.
    Determination MT.
204. **A chapter on rules in the handbook** (2027-01-01). The user wants a
    chapter in the developer handbook on how to make rules in code, and the
    rules as pages of the type `OKF-Rule` described much more fully, both
    with examples. Determination MZ.

## Determined by Claude, confirmed

On 2026-12-06:

- **AN. `examples/` holds five bundles:** the four of the folder
  `bundles/` of the OKF project at commit 527e81a, each renamed with the
  prefix `okf-` (`acme_retail` becomes `okf-acme-retail`), without the
  file `viz.html`, under the Apache License 2.0 (copied as
  `LICENSE-APACHE-2.0`); and `fina-s1`, the only coffee machine bundle
  found, under CC BY 4.0. `THIRD-PARTY.md` names origins and changes,
  `NOTICE` points to it, `library.json` lets the library show them.
- **AO. "Remove all x- properties"** is read as: every top-level key of
  the front matter that starts with `x-`, with its value; nothing in the
  body, so a log line that names `x-acme-not` stays. The actor
  `henniagent/1.0` in `generated.by` stays, as it is a value, not a key.
  `tests/examples.test.ts` checks that no such key is left.

On 2026-12-08, confirmed with decision 41:

- **EG. The screenshots of the handbooks** (decision 40): taken by
  `apps/bundle-viewer/scripts/manual-screenshots.mjs` from the viewer on
  the library of the examples, in English, at 1280 pixels (one at the
  width of a phone), as PNG in `images/` of each handbook that uses them
  (the two bundles stay independent, so a picture may stand twice), with
  placeholders for the paths of the computer and a covered API key; no
  caption beyond the alternative text. 28 pictures in the manual, 17 in
  the quickstart; the installation with Docker has none, since the Docker
  Manager and a terminal are outside the viewer.

## Determined by Claude, unconfirmed

- **MT. How the entry point is laid out** (2027-01-01, unconfirmed). Decision
  201. `manuals/welcome-to-the-okf-viewer` has four pages without folders. It
  repeats no instructions, and the welcome page `/welcome` stays what shows the
  viewer on a first visit. It links to the bundle under "Where do you
  start?" and at its end, only when the library shows the bundle to the
  visitor, so that no address of a host stands in the application. The
  entry of a release in `whats-new.md` is written before the release. A test
  checks the links to the public viewer against the files of `manuals/`.
- **EQ. The article** (decision 47) lies in `manuals/introducing-henniokf/`,
  beside the handbooks, so that the source `manuals` with the layout
  collection takes it without a new source; it reuses screenshots of the
  handbooks and photos generated earlier for the articles on the
  application, and makes no new image.
- **EW. The Fina S2** (decision 53): the variant has a steam boiler of
  1.0 litres in place of the thermoblock, so that it brews and froths
  at the same time; it follows from that: 2200 W, about 8 minutes to
  heat up, 12.4 kg, a depth of 370 mm, the settings "Steam boiler" and
  "Steam pressure", the blinking cloud, E5 for the steam boiler, about
  50 minutes of descaling, and in the glossary "Dual-boiler machine" and
  "Steam boiler" in place of "Single-circuit machine" and "Thermoblock".
  Every other page is that of `fina-s1` with the name of the machine
  changed, its `generated` kept; the changed pages carry a new
  `generated`. The photos are those of `fina-s1`, and the spare parts
  keep their numbers `FS1-...`.
- **FD. The copies with the profile** (decision 58) lie in
  `examples/fina-s1-scp/` and `examples/fina-s2-scp/`, in the folder
  Machines; their titles end in " (SCP)", the root `index.md` gains a
  paragraph on the profile and the log an entry. Every concept has an id
  `urn:uuid:` (random, version 4) and revision 1, the root `profile:
  "0.1"` and `lang: en`. A page counts as the same in both manuals when
  its text is the same but for the name of the machine and `generated`;
  so 18 pages share their id, and 14 of the Fina S2 have their own.
  `about-this-manual.md` of the Fina S2 is one of them, since it names
  the variant. `tests/examples.test.ts` checks the rule.
- **FJ. The espresso machines follow decision 62**: a page of the Fina
  S2 shares its id with the Fina S1 only where its text is the same
  word for word; 12 pages do. The 6 pages that differ only in the name
  of the machine got ids of their own, like the 14 that differ in
  content, and each of those 20 names its page of the Fina S1 with
  `relations: variant-of`. This replaces the rule of determination FD
  that ignored the name. `tests/examples.test.ts` checks it.
- **FR. The faulty sample bundles** (decision 66): the folders have the
  ids `okf-samples` and `scp-samples`; `fina-s1-scp` and `fina-s2-scp`
  move from OKF Samples to SCP Samples and stand in no other folder. The
  faulty bundles lie in `examples/` beside the others, named `faulty-…`:
  `faulty-okf` and `faulty-okf-no-index` in OKF Samples, `faulty-scp`,
  `faulty-scp-copy` and `faulty-scp-root` in SCP Samples. Each page
  names the findings it should raise. They raise every code of the
  reading core and the index but `path-case-clash` (two names that differ
  only by case do not fit in one folder on a Mac), `scp-revision-decreased`
  (it needs an earlier reading; `faulty-scp-copy` says how to raise it)
  and the codes of the application. URNs use the namespace `example`
  (`urn:example:faulty-scp:…`). `tests/examples.test.ts` fixes the codes
  of each bundle.
- **FV. The form of the German translations** (decision 70): a
  translation keeps the folders, file names, images and `type` of its
  English bundle, so only the text and the anchors of the glossary,
  which follow the German terms, differ. Every concept carries the
  `x-okf-scp` block of its English page unchanged (id, revision,
  relations, role), the root the language `de`; `generated` names the
  translation. Tags are translated. The labels of the display and the
  signal words are German (GEFAHR, WARNUNG, VORSICHT, HINWEIS, UMWELT).
  A page the two English manuals share has the same German text in both
  translations, so that decision 62 holds in German as well. The title
  keeps " (SCP)". The text is translated from the English bundles, not
  from the German source the English manual names.
- **FW. The form of the combined bundle** (decision 71): the bundle
  `examples/fina-scp-combined` holds each former bundle as a folder
  (`fina-s1`, `fina-s2`, `fina-s1-de`, `fina-s2-de`). The root declares
  English, so every German concept carries `lang: de`. Decision 62 and
  the rule against one id twice in one language let a page the two
  machines share stand only once, in the folder of the Fina S1, with the
  text, id and revision of its former bundles, so that no copy diverges.
  The folders of the Fina S2 hold their own pages, the images these use,
  and lists that link the shared pages in the folders of the Fina S1. The
  text of a page is not changed, so a link keeps its former target: six
  pages of the Fina S2 link a shared page that is not in their folder
  (`link-broken`, twelve with German), and a shared page links the pages
  of the Fina S1. The four maps in `maps/` (`type: Table of contents`,
  `role: map`) follow the chapters of the former root `index.md` and the
  folder lists. The German maps are translations of the English ones
  (same id, `lang: de`), so the bundle holds two map concepts in two
  languages, beside the map `first-espresso.md` in both languages. The
  former root `index.md` becomes the `index.md` of its folder, with a
  paragraph on the combined bundle in place of the one on the profile,
  and without the link to the former log.
- **GC. The second part and the documentation** (decision 74): the
  article `extensions.md` is titled "Four switches and a plain core",
  with a generated photo and 17 screenshots `ext-*.png`, taken from the
  viewer on `main` with the library of the examples by a script outside
  the repository, and the detail page "Extensions and hazards". The
  first and third articles point to the parts of the series. The
  manual and the quickstart are left to pull request 5, which documents
  the rebuild there. The screenshots are not part of
  `manual-screenshots.mjs`.
- **HK. A guide for publishers as a bundle of its own** (2026-12-15,
  unconfirmed). The user asked for a document that describes the viewer
  and all its features for people who want to make their OKF bundles
  available to others, with the advantages over Obsidian as a viewer.
  It is the bundle `manuals/henniokf-publishing`, "Publishing Bundles
  with the OKF Viewer", in English like every file of the repository,
  in the folder Knowledge of both library files. It follows the path of
  a publisher in eleven pages and points to the OKF Viewer Manual for
  the details, so that the manual stays the one place of every step. Its
  images are copies of screenshots of the manual, since a bundle links
  no file outside itself. The page "Compared with Obsidian" states only
  what the pages of obsidian.md said on 2026-12-15, cites them as sources
  of the page, and names where Obsidian is the better choice: writing,
  no server, a site closed by passwords, and reading comfort.
- **HZ. What of `knowledge/` survives** (2026-12-19, unconfirmed). The
  tests of the reading core name the rule numbers of the page "Consumer
  rules" and AGENTS.md the finding codes and the package graph. These
  three pages move to `context/consumer-rules.md`, `context/findings.md`
  and `context/package-graph.md`, without front matter. The rest of the
  bundle is deleted. `tests/knowledge.test.ts` becomes
  `tests/manuals.test.ts`, the folder Knowledge of the example library
  becomes Documentation (id `documentation`), and the image no longer
  copies `knowledge/`.
- **IA. The documentation keeps the facts of the manual** (2026-12-19,
  unconfirmed). The pages of `okf-viewer-documentation` take their facts
  from the former manual and guide, checked against the labels of the
  interface, such as "Page details" in place of "About the page", and
  against the code where the new look changed them. Reference pages,
  such as the tools of MCP, the settings and the start configuration,
  keep their tables and get a short opening in the new tone. The folder
  Features of the guide is dropped, its links lead to the pages by role.
- **IB. The shape of the series** (2026-12-19, unconfirmed). Decision
  103 in five parts. Part 1 tells the origin and the trust badge, part 2
  the library with sources, folders, the search in context and the graph,
  part 3 roles, comments and visibility, part 4 agents, the search and
  the plugins, part 5 the extensions and the three ideas. The three
  existing articles keep their files and titles as parts 1, 3 and 4. The
  closing section "Thank you for reading" may tease the next part, an
  exception to "no outlook" that decision 103 asks for. The six
  infographics are drawn as HTML in the colours and fonts of the variant
  OKF and photographed, the two new covers come from Magnific, and the
  new screenshots are taken by hand at twice the pixel density, outside
  the screenshot script.
- **IE. The actor and time of the review of the espresso bundles**
  (2026-12-20, unconfirmed). Decision 106 names the user as
  `human:armin-pfarr`, the name `examples/THIRD-PARTY.md` already gives as
  the author of `fina-s1`, and the time as 2026-12-15T12:00:00Z, noon UTC,
  after every `generated.at` of these bundles (the latest is
  2026-12-11T10:00:00Z). The event is one line after `generated`, the same
  in every copy, so the tests that compare the copies stay as they are.
  Each `log.md` has an entry. A page changed later drops back to
  unverified until someone reviews it again.
- **IG. Pictures of every component** (2026-12-20, unconfirmed). The user
  asked for an example of how each component looks. Each reference page
  of `manuals/okf-ui-components` ends with "How they look", a picture of
  each component in OKF and in Playground, cut from the running viewer
  on the example library by its element. Playground is shown by setting
  `data-style="playful"` on `html` after loading, which is all the
  variant needs, so no setting of the instance changes. The script
  `component-screenshots.mjs` takes them and makes them smaller through
  sharp, which Next.js brings along, as PNG with a palette (about 3 MB for
  163 pictures). Folded safety messages are shown by setting the
  attributes the component would set.
- **JO. How the tutorial is laid out** (2026-12-22, unconfirmed). Decision
  127. The code lies in `tutorial/`, one workspace per step, apart from
  `apps/`, where the applications in use and those of a reader live. A
  chapter has the name of its step and quotes only code that stands there;
  a test compares them. The command line runs TypeScript with Node.js 22.18
  directly, without a build. For this the relative imports of
  `okf`, `okf-scp`, `okf-sources`, `okf-index` and `okf-mcp` name their
  file extension; the packages of the website do not need it. All steps
  read one made-up bundle, the Team Handbook in `tutorial/handbook/`.
- **JP. How the wiki of the tutorial writes** (2026-12-22, unconfirmed).
  Decision 127. The packages stay readers, writing is code of the wiki. It
  writes to the bundle `handbook` only. A proposal is a file in
  `.data/proposals/` with the text before and after; accepting it fails when
  the page changed since. An accepted page has the agent as `generated.by`
  (`process:<user name>`) and the admin as a further `verified` entry. The model runs at the agent.
- **JQ. The reference of the packages** (2026-12-22, unconfirmed). Decision
  127. It names the modules and functions an application calls most, not
  all of them, since the comment at the top of each module has the rest. The
  components stay in `okf-ui-components`. A new package needs its page, and
  a function that is renamed fails the test until its page changes along.
- **JS. Steps 6 and 7 of the tutorial** (2026-12-23, unconfirmed). Decision
  129. A coding agent builds an application of its own, a list of pages
  that need attention, and a second request changes it. Both are real runs
  with the skill `okf-app-building`. The code stays as the agents wrote it,
  apart from the name and the description of the workspaces. The request
  lies beside it as `BRIEF.md`, and a test compares it with the chapter. The
  skill does not offer these two folders as a start for a copy.
- **KI. How the bundle on changing the viewer is laid out** (2026-12-25,
  unconfirmed). Decision 141. The bundle is `manuals/enhance-okf-viewer`, in
  English like the others, with one folder per section. It teaches by two
  examples, the page "Making a layout" of `okf-ui-components` stays the
  reference of the keys. Harbour and Greenhouse stand only as quoted code
  and pictures, not in `layouts/`, so that no admin has to choose among
  examples. A test puts them together from the pages and runs the check of
  the layouts. The run with AI was made by the agent that wrote the page.
- **KK. What the gallery shows and where it lies** (2026-12-25,
  unconfirmed). Decision 143. The bundle is `examples/my-virtual-gallery`,
  in a folder Art of the library. Paintings whose painters died less than
  70 years ago are described and not shown, and so is Kahlo. A photo of a
  painter or a museum may carry CC BY or CC BY-SA, `image-credits.md` names
  author, licence and source of each. Prices are as of December 2026.
- **KQ. How the guide to sources of one's own is laid out** (2026-12-25,
  unconfirmed). Decision 144, its fifth step. The bundle is
  `manuals/connect-knowledge-sources`, in English like the others, five
  pages without folders (six since 2026-12-26, with the file of a vault). The service uses no package, so that it can be
  carried over to another language, the converter uses the framework. Both
  stand only as quoted code, and a test runs them. The documentation of the
  viewer stays the place for admins, `build-your-own-okf-app` the one for
  the functions of `okf-producer`.
- **KZ. How the guide serves admins and developers** (2026-12-26,
  unconfirmed). Decision 153, on top of KQ. The two parts are headings in
  the `index.md`, not folders, so that every page keeps its address and its
  comments. Two maps, `for-administrators.md` and `for-developers.md`, give
  each part contents of its own. The second example, a converter for recipes with folders,
  links, a picture and provenance, stands only as quoted code like the
  first. `tests/source-guide.test.ts` runs it and the tests the guide gives
  the reader. The function reference of the framework stands here from the
  view of a converter, the page of `build-your-own-okf-app` stays the short one.
- **KW. How the article on OKF as a contract is laid out** (2026-12-26,
  unconfirmed). Decision 150. It is part 3 of six, "OKF Is a Contract. You
  Don't Have to Write in It.", and the former parts 3 to 5 move up by one,
  with their files unchanged. Four detail pages, on the contract, tables,
  vaults and the control file. The examples are the software list of an
  invented company and the vault on the Zettelkasten, both from
  HenniOKFExamples. The exact keys stay in `connect-knowledge-sources`.
  Part 2 ends by teasing the new part. Since 2026-12-29 the article itself
  shows how both converters are set up, step by step, so that a reader sees
  how little it takes (wish of the user). It describes them one after the
  other, first the table, then the vault, each with its configuration (wish
  of the user). The complete file for the table
  stands on the page The control file.
- **LV. How the handbook for developers is laid out** (2026-12-28,
  unconfirmed). Decision 179. Each page stands in a folder by topic
  (`start`, `layouts`, `interface`, `viewer`, `tutorial`, `packages`,
  `converters`), and four maps order them, Make a Layout, Change the Viewer,
  Build Your Own App and Write a Converter. The page of a package that has a
  topic of its own stands there, `okf-react` under `interface/` and
  `okf-producer` as `converters/framework.md`. How to install the repository
  stands only in `start/setup.md`. How a release is made moved from
  `context/releases.md`, which is gone, to `viewer/releases.md`.
- **LN. How the three manuals are laid out** (2026-12-28, unconfirmed).
  Decision 171. The maps are named Up and Running, User Manual and Admin
  Handbook. The pages stand in folders by topic (`basics`, `reading`,
  `taking-part`, `agents`, `writing`, `installing`, `running`,
  `reference`), so most addresses changed, without a redirect. The folder
  `publishing` is dissolved. `INSTALL.md` only leads to the pages. The
  comparison with Obsidian moved to `introducing-okf-viewer`, and the
  list of every feature is gone, since the welcome page has it.
- **MQ. How the article on maps is laid out** (2026-12-31, unconfirmed).
  Decision 198. It is part 4 of seven, `two-tours-one-gallery.md`, "The $450 Million
  Painting That Hangs in Two Places at Once", and the former parts 4 to 6 move
  up by one, with their files unchanged. The Salvator Mundi stands in both
  maps of the gallery and carries the text. Part 3 teases it, and it takes
  over the look at accounts from part 3. Part 7 keeps the reading path as an
  extension and leaves the reader and the e-book to part 4. The user found the
  first version too short (2026-12-31). The article now walks along both tours,
  compares a map with search, tags and graph, and builds a map step by step
  with My Cookbook. Both bundles are not in this repository, so
  `manual-screenshots.mjs` does not take `gallery-*.png` and
  `cookbook-map-page.png`.
- **MZ. Where rules are described** (2027-01-01, unconfirmed). Decision 204.
  Both kinds stand in `manuals/developer-handbook/rules/`, under the map Write
  a Rule, although a rule page needs no code. So the choice between them stands in one
  place. `okf-viewer-documentation` keeps one short example in
  `writing/findings.md` and the page for admins on shared rules,
  `okf-viewer-extensions` the specification. The rules in code are examples
  only and are not built in.
