# Decisions

What the user decided and what Claude determined, with date. Read before
changing a determination, before asking a question that may already be
decided, or before entering a new decision. New decisions of the user are
appended with the next number. Own determinations go into the last list,
"unconfirmed", with the next letter and are named to the user; once
confirmed they move to the list "confirmed". A changed decision stays
with its date; the new one gets a number of its own.

## Decided by the user

On 2026-12-06:

1. **A monorepo for OKF applications.** This repository holds the
   reusable components for applications in the Open Knowledge Format. It
   is completely standalone and names no other repository as its origin.
   `AGENTS.md` and `context/` record the rules and the state of knowledge.
2. **A knowledge bundle.** `knowledge/` holds an OKF bundle that explains
   the structure and the components of this repository, so that another
   language model can learn its way around from it.
3. **Language.** The chat with the user is German; every file of the
   repository is English.
4. **OKF as the standard defines it.** The packages read OKF v0.3 and add
   no extension of the format of their own; since decision 63 they also
   read the OKF Structured Concept Profile where a bundle declares it.
5. **Sources of bundles, for several applications.** A package knows five
   ways to hold bundles: a directory that is one bundle, a zip file that is
   one bundle, a Git repository (GitHub, Gitea or any other host) that is
   one bundle, a directory with several bundles and a Git repository with
   several bundles.
6. **Shared UI components with one style sheet; Tailwind may be assumed**
   (2026-12-06). `@okfmono/okf-react` takes over five parts several
   applications need: the findings, the list of sources, the navigation of
   a page (breadcrumb, previous and next, table of contents), "Linked
   from", and the search results (excerpt, count, bundle filter, facets,
   hits, paging), with a style sheet they share. The style sheet may
   require Tailwind CSS 4.
7. **The graph and the image viewer for several applications**
   (2026-12-06). A graph is limited to one bundle or is the local graph of
   a page.
8. **Determination T confirmed** (2026-12-06): the graph splits in two
   modules of `@okfmono/okf-index`, `graph-model` (types, `GRAPH_LIMIT`
   5000, `TYPE_COLOURS` 10, `typeSlots()`, `degreesOf()`; no import, safe
   in the browser) and `graph` (`bundleGraph()`, `localGraph()`,
   `readGraphRequest()`, `graphFor()`). A node's id is its `pageId`, since
   a graph never leaves its bundle. Without an index the functions answer
   null; an unknown bundle or page gives an empty graph.
9. **Determinations U to X confirmed** (2026-12-06):
   - U. Every page is a node; edges are the links between any two pages
     (`page_link`, kind `link`) and the path fields of concepts (`edge`).
     The graph of a bundle has the options `files` and `orphans`; the local
     graph has one or two steps.
   - V. The drawing uses Sigma.js 4, Graphology 0.26 and ForceAtlas2 0.10
     (MIT), dependencies of `@okfmono/okf-react`, loaded only in the
     browser, from a fixed start; colours from the tokens
     `--color-okf-graph-1` to `-10` and `-none`. A click opens the page
     through `next/navigation`; `next` is a peer dependency.
   - W. `LocalGraph` loads from a route of the application given as `src`
     and adds `depth`; client components take plain labels, no functions.
   - X. `ImageViewer` is rendered once in the layout, finds
     `.okf-content img.okf-image` (or `selector`) after every change of
     page and opens a modal dialog; images inside links stay links.
10. **Determinations A to S confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
11. Withdrawn by decision 21.
12. **The application** (2026-12-06): a web application that shows
    several bundles; its sources are configured. The folders use the
    photos of an empty steel folder and of a bundle (`folder.webp`,
    `bundle.webp`), which the user supplied. Determinations AG to AM.
13. **Examples, tags and graphs in every application** (2026-12-06): the
    test bundles of the OKF project and the coffee machine bundle lie in
    `examples/`, with every front-matter key `x-` removed; the tag cloud
    and the graph view work in every application. Determinations AN to
    AS.
14. **Determinations AN to AS confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
15. **Determinations Y to AM confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
16. **Accounts, comments and MCP in every future application**
    (2026-12-06): user management with the roles user, admin and agent;
    users comment, admins create accounts, agents reach the contents over
    MCP. The newest MCP with skills, and backward compatible over the old
    MCP interface. Built as reusable components. This changes the rule of
    the package graph that accounts, comments and MCP stay outside the
    packages. Determinations AT to BG.
17. **The user management that is tried and tested, nothing new without
    good reason** (2026-12-06): the accounts follow a user management that
    already runs in practice: Better Auth with username, passkeys, the
    admin plugin and API keys, the first admin in the form of the page to
    sign in with a setup token, a user management on one page with the
    API keys of agents, and an MCP endpoint that takes only API keys. Of
    its roles there are only three: user (reads and comments), admin and
    agent (reads over MCP with an API key). Comments stay as they are, one
    panel per page, now on these accounts. Determinations AT to BG are
    withdrawn; BH to BR take their place.
18. **Determinations BH to BR confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
19. **Style variants with the choice and the editor** (2026-12-07), as the
    application they are ported from has them. The shipped variants are
    named OKF, Standard and Elegant (identifiers `okf`, `standard`,
    `elegant`), and the fonts Inter, Space Grotesk and JetBrains Mono are
    taken along as files.
20. **Determinations BS to CC confirmed** (2026-12-07): the search field
    with suggestions and `/api/search`, and the style variants, as they
    stand below under "Determined by Claude, confirmed".
21. **One application** (2026-12-07): the bundle viewer is the only
    application. With `OKF_BUNDLE` it is seeded with one bundle, and a
    library of one bundle without folders opens that bundle from the
    start page.
22. **The application is called bundle viewer** (2026-12-07):
    `apps/bundle-viewer`, package `@okfmono/bundle-viewer`. Determination
    DK.
23. **The layout and the type of the reading page are taken over as they
    are in the application the packages were ported from** (2026-12-08):
    the frame, the header, the footer, the reading view with its folding
    contents and the rendering of the body of a page. Determination DM.
24. **The menu and the search of the header too** (2026-12-08): the menu
    behind a button on a phone, and the search as a magnifier with a panel
    below the header, as in that application. Determination DN.
25. **The type of a page leads to the concepts of that type**
    (2026-12-08): at first within the bundle, with the choice of every
    bundle. Determination DO.
26. **The bundle `knowledge/` is shown in the library under Knowledge**
    (2026-12-08). Determination DP.
27. **The instance loads its bundles from GitHub** (2026-12-08): a seed
    with Git sources, the token set by the user in the Docker Manager;
    the instance on the VPS changed to it. Determination DQ.
28. **Backup and sync after a push, and an entry to all types**
    (2026-12-08): the backup runs on the VPS, a push brings a new state at
    once, and a page shows all types and leads to their concepts.
    Determinations DR, DS and DT.
29. **The comment function as in the application the packages were
    ported from** (2026-12-08): the comment mode with the speech bubble,
    places in the body of a page, marks, the bar and the dialog, replies,
    the states open and archived; the simple comments below the page go.
    Determinations DU to DY.
30. **A page that lists all comments** (2026-12-08). Determination DZ.
31. **A filter by bundle and author in that list** (2026-12-08).
    Determination EA.
32. **Paging in that list** (2026-12-08). Determination EB.
33. **Comments in the MCP tools** (2026-12-08). Determination EC.
34. **Determination EC confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
35. **Three bundles in the folder Knowledge** (2026-12-08): HenniOKFMono
    (the bundle `knowledge/`), HenniOKFQuickstart (installing, purpose and
    use, and the basics of OKF, for people with little IT know-how, in the
    style of a book "for Dummies") and HenniOKFManual (the use for every
    role: admin, user, guest, language model; a quick installation and one
    with Docker). Determination ED.
36. **Determination ED confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
37. **The boxes of the handbooks in different colours** (2026-12-08):
    a box of one colour for every kind is not logical. Determination EE.
38. **Determination EE confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
39. **The search on folders and bundles** (2026-12-08): a search can be
    limited to folders and/or bundles, the other filters stay, as
    elegantly as possible in the interface; the choice already in the
    search field. Folders stay as they are: only the application assigns
    bundles to folders, a bundle may stand in several. Determination EF.
40. **Screenshots in the handbooks** (2026-12-08), many of them, taken
    automatically. Determination EG.
41. **Determinations EF and EG confirmed** (2026-12-08), as they stand
    below under "Determined by Claude, confirmed".
42. **Comments anchored lastingly, no second copy of the backups**
    (2026-12-08): no second copy of the backups on another machine. The
    anchoring of comments is built, but no change of a bundle is
    allowed. In a next step the user wants to define an OKF Structured
    Concept Profile: bundles that use it can give a concept an id, a
    revision number and a language, so that, among other things,
    identity and position in the bundle can be told apart.
    Determinations EK and EL.
43. **The reading page with a panel on the right** (2026-12-08), from
    suggestions for the interface: on a phone "Contents" and "About the
    page" as actions of the reading bar, the panel from the right, nearly
    the full width, the reading position kept on closing; on the desktop
    the panel over the text, "Pin" turns it into a column on wide screens
    without making the text too narrow; the views "Details" (sources,
    date, tags, incoming links) and "Graph"; at the title only a compact
    trust status and the notice of a deprecated page with its successor;
    the bundle and the type not twice on a phone. The graph is a short
    orientation: the panel opens on "Details", the graph is a small view
    with a link to the large one, and another page brings back
    "Details". First this step; the search, comments at the paragraph,
    the start page and boxes of warnings follow one by one, each after
    the user's agreement. Determination EM.
44. **Determinations EH to EM confirmed, the view of the panel kept**
    (2026-12-08): EH to EM as they stand below under "Determined by
    Claude, confirmed". Keeping the view of the panel from page to page
    is better: whoever follows a link in the graph sees the graph of the
    next page. This replaces the return to "Details" of decision 43.
45. **The search page** (2026-12-08), the second step of the suggestions
    of decision 43: right below the field where the search looks and how
    many hits there are; the filters set as chips that can be removed;
    type, status, trust and review behind one button "Filter"; with no
    hit first an action that widens where the search looks and keeps the
    words. Determination EN.
46. **Determination EN confirmed; comments at the paragraph** (2026-12-08):
    EN as it stands below under "Determined by Claude, confirmed". The
    third step of the suggestions of decision 43: a paragraph with
    comments carries a small speech bubble with their number; a click
    opens the thread; the comment mode stays to choose a new place. On
    the desktop the thread opens in the panel on the right; where a graph
    is pinned there, the thread takes its place for a while, and closing
    it returns to the graph. Determination EO.

47. **Every open determination confirmed; the start page; an article**
    (2026-12-08): every determination that was still open, CD to EB and
    EO, as they stand below under "Determined by Claude, confirmed".
    Then the fourth step of the suggestions of decision 43, the start
    page. Alongside, a bundle with a Medium
    article of 10 to 12 minutes that presents the application, its
    motivation and its features, with concept pages that go into the
    detail, after the model of the earlier articles on the application;
    it lies in the folder Knowledge of the library.
48. **The OKF Structured Concept Profile, a first draft** (2026-12-08):
    the profile announced in decision 42 is called "OKF Structured
    Concept Profile". A first specification is written as an OKF bundle,
    for the user to review. Decision 4 stands: the packages do not read
    the profile until the user agrees to it. Determinations ER and ES.
49. **The concept id optional, translations two ways, revisions for
    meaning** (2026-12-08), answers to the draft of decision 48: the
    concept id is optional and may be missing; a translation may be a
    page of the same bundle or a parallel bundle, one per language; the
    revision is raised only when the meaning changes, for example when a
    new variant is added. This replaces the parts of determination ER
    that said otherwise (the id SHOULD be on every concept).
    Determination ET.
50. **The concept id is a URN** (2026-12-08): the concept id of the
    profile is a URN, of the namespace `uuid` or of any other; it need
    not be a UUID. So it names a concept across bundles, and parallel
    bundles of a translation are related by it alone: determination ET
    (`x-scp-bundle-id`) is withdrawn. Determination EU.
51. **The keys of the profile in one map** (2026-12-08): every key of
    the profile lies in a map under the extension key `x-scp`
    (`x-scp: { id, revision, lang }`, at the root `profile` and
    `lang`), not as flat keys `x-scp-...`. This replaces that part of
    determination ER. Determination EV.
52. **The map is named `x-okf-scp`** (2026-12-08): in two parts, as OKF
    names extension keys `x-<producer>-<name>`, in place of `x-scp`.
    Written in lowercase, as every key of OKF.
53. **A variant of the espresso machine** (2026-12-08): a further example
    bundle `examples/fina-s2`, the description of a variant of the
    machine of `fina-s1`, with most concepts the same; it does not use
    the Structured Concept Profile yet. Determination EW.
54. **Tools of a bundle and tags of a page** (2026-12-08): the links to
    the graph, the tags and the types of a bundle stand as a compact bar
    of icon buttons with a short word under the title of the bundle; the
    tags of a concept always stand directly under its title.
    Determination EX.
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
58. **The espresso machines with the profile** (2026-12-09): copies of
    `fina-s1` and `fina-s2` that use the OKF Structured Concept Profile.
    A page that says the same in both manuals carries the same concept
    id and revision in both; a page whose content differs for the Fina
    S2 is a concept of its own with an id of its own. Determination FD.
59. **Maps in the profile** (2026-12-09): the Structured Concept Profile
    defines maps. A map holds the structure of the content of a bundle,
    like an `index.md`, but is an ordinary concept with id, revision and
    language. A bundle may hold several maps. The profile defines no type
    for them; the author chooses the type, and the front matter marks the
    concept as a map of the profile. Determination FE.
60. **Relations in the profile** (2026-12-09): the Structured Concept
    Profile takes up classified links in the front matter, such as
    contains and supersedes, with their inverses such as part-of. Based
    on the proposal: `x-okf-scp.relations`, a fixed vocabulary, one
    direction stored and the inverse derived, targets as path or URN,
    `supersedes` in step with `superseded_by` of OKF. Determinations FH
    and FI.
61. **`contains` and maps independent** (2026-12-09): determination FI
    is confirmed: `contains` describes the matter, a map the reading,
    and neither implies the other.
62. **The same id in two bundles** (2026-12-09): copies of a concept
    with the same id, language and revision must have the same text;
    when they differ, the reader warns (`scp-revision-diverged`, found
    by the text without `generated` and `x-okf-scp`). Among copies of
    the same revision the reader shows the one of the bundle it comes
    from, else a choice. Comments stay with their bundle; a copy in
    another bundle shows how many there are, such as "2 comments in
    Fina S1". Determination FJ.
63. **The packages read the profile** (2026-12-09): decision 4 is
    loosened. The packages read OKF v0.3 and, in a bundle whose root
    declares it, the OKF Structured Concept Profile; they add no other
    extension of the format. The implementation follows the plan of
    five steps: reading and checking in `@okfmono/okf`, the index and
    the details of a page, across bundles, maps as navigation, MCP and
    the documentation. Determination FK.
64. **Writing rules** (2026-12-09): the prose of this repository follows
    binding writing rules, kept in `context/writing-rules.md` and named
    in `AGENTS.md`. No dash, no semicolon, no colon in the prose of an
    article, sentences of at most 35 words, a list of phrases and stems
    to avoid, plain tone without artificial conclusions. Determination
    FM.
65. **Skills in the repository** (2026-12-10): the skills for recurring
    work are kept in English in this repository, for deploying to the
    VPS, writing the articles and writing bundles with the profile.
    Determination FP.
66. **Sample folders with faulty bundles** (2026-12-10): the folder
    Machines of the example libraries is named OKF Samples, a new folder
    SCP Samples holds the two espresso machines with the profile, and
    both folders gain bundles that break the rules on purpose, so that
    the checks and findings can be tried in the viewer. Determination FR.
67. **A revision that went down is reported once** (2026-12-10): the
    index reports `scp-revision-decreased` in the index built after the
    decrease and then takes the lower revision over, so a corrected
    mistake does not warn for ever. This replaces the sentence of
    determination FN that the finding stays until the revision rises
    again. Determination FS.
68. **Skills and plugins in the profile** (2026-12-10): the profile gains
    the roles `skill` and `plugin` beside `map`. A plugin names its
    skills with the relation `contains`; a skill may stand in several
    plugins; both have their own id and revision, so a reader can say
    that a newer one exists. Delivering a plugin over MCP and further
    roles such as `agent` or `command` come later. Determination FT.
69. **Findings per bundle, no type or role "finding"** (2026-12-10): the
    findings of a bundle stand on a page of their own under the bundle,
    for everyone who reads the bundle and without paths of the server,
    with the pages due for review now. A page names the number of its
    own findings. `/status` and `/about` only refer to these pages.
    Agents get a tool for the findings over MCP. Neither OKF nor the
    profile gets a type or a role `finding`: a finding is derived at each
    reading, depends on the time and on the other bundles of the library,
    and is never written into a bundle. Determination FU.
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

72. **Skills of a bundle as plugins for Claude Code and Codex**
    (2026-12-10): a new example bundle holds three skills for reviewing
    a bundle (against OKF, against the profile, against the writing
    rules) and pages that say what it is for and how it is used. The
    viewer makes a plugin for Claude Code and Codex from the skills of a
    bundle, always and by itself, refers to it, and says how an agent
    loads it. Every plugin concept of a bundle is published as a plugin
    too. Codex gets the plugins as a zip file with a marketplace to
    unpack, since it takes a marketplace only from a directory or a Git
    repository. The user confirmed the details of determination FX
    ("Passt alles"), so FX is confirmed.

73. **Three layers: the viewer, its extensions, the profile**
    (2026-12-11). The OKF Viewer reads ordinary OKF bundles. Its
    extensions are types the viewer treats in a special way: maps, skills,
    plugins and, new, hazards as a type of their own beside the warnings
    in the text. They do not hang on the profile, and the key `role` goes.
    The OKF Structured Concept Profile keeps identity, the lifecycle with
    revisions, the language and the relations, and gains a relation that
    joins a hazard with any concept. The extensions and the profile are
    to be switched on and off by the admin. The user confirmed every
    recommendation of the concept on 2026-12-11 ("implement everything as
    recommended"): the types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and
    `OKF-Hazard` by the key `type` of OKF, the relation `has-hazard` with
    the inverse `hazard-of`, extensions built into the repository with a
    register and switches at `/settings/extensions` (no code loaded at
    run time), the word "extension" in the application because "plugin"
    means the plugins for agents, links in the body where there is no
    profile, a hard cut for `role`, and the warning blocks of the copies
    with the profile as pages of the type `OKF-Hazard`. Four steps: types
    in place of `role`, the register with the switches, hazards, moving
    the profile out of the core. Step 1 is done (determination FY).

74. **A series of articles, the documentation after the rebuild**
    (2026-12-11): a further article on the rebuild of decision 73 is the
    second part of the series in `introducing-henniokf`, the article on
    the profile the third, with many more screenshots than before. The
    documentation follows the rebuild. Determination GC.

75. **Embeds as an extension** (2026-12-11): a page takes in the text of
    another concept of its bundle, and the bundle stays plain OKF. The
    user asked for an extension "embeddings" with a reading mode
    "resolved" and confirmed all six recommendations of the concept on
    2026-12-11 ("I accept your recommendations for all decisions"). The
    syntax is a link with the title `embed` alone in its paragraph. The
    extension is called `embeds`, "Embeds" and "Einbettungen". "Resolved"
    is the reading mode while the extension is on, with "Source" to
    choose. At most three levels are resolved, as a fixed number.
    Comments belong to the page a text comes from. With the profile the
    link is taken as written, and a link to the wrong language is a
    finding. Four steps: the reading core, the viewer, MCP, the examples
    with the documentation. Determination GD.

76. **The forms of a safety message** (2026-12-11): the user asked to
    take over the look of the safety messages of his earlier viewer. A
    safety message has the subtle form, with the signal word in the
    colour of its level and the level as the left edge, or one of the
    forms after ISO 3864 and ANSI Z535.6, with the signal word in a
    panel on the safety colour of its level. The form is a value of the
    style variant. The safety colours are fixed. Determination GE.

77. **The safety messages follow the earlier viewer fully** (2026-12-11):
    the user found the display of decision 76 not right yet and missed
    the preview in the settings. The box takes the structure and every
    rule of the earlier viewer, with folding, the sign of a notice and
    the messages on harm to nature, and the editor of a variant shows
    safety messages in its preview. Determination GF.
78. **Trusted origins and request limits after the security audit**
    (2026-12-12): the user read the summary of `Securityaudit.md` on the
    branch `work` and asked for its two urgent points of small effort.
    Requests with a cookie are trusted only from the origin of `OKF_URL`
    and from origins named explicitly, and MCP, comments, `/sync`,
    uploads and sign-in per account get request limits with HTTP 429.
    Determination GG.
79. **A new password is entered twice** (2026-12-12): the user asked
    that creating an account and changing a password need the password
    twice. Every form that sets a password (the first admin, a new
    account, the password the admin sets, the own password) has a field
    `passwordRepeat`. The server actions compare it and reject with the
    code `passwordMismatch`. The own password goes to Better Auth from the
    browser, so that form compares before it sends.
80. **Signing up with a confirmed address, e-mail and a forgotten
    password** (2026-12-12): the user asked what self-registration would
    need and then asked to build it. It is switched by configuration and
    off by default, every account that signs itself up confirms a real
    e-mail address, mail goes out over SMTP, and "forgot password" comes
    with it. The sender on the VPS is a mailbox at the provider of the
    domain over port 465, with a Gmail address and an app password as
    the documented alternative. Sign-in through GitHub or Google is not
    built. Determination GH.
81. **Fewer and stronger MCP tools** (2026-12-12): the user showed the
    tools of another MCP server for OKF bundles (eight tools for small
    models, the vocabulary of the bundle in the description of its
    search) and said yes to six recommendations. `search` names the
    bundles, types and most frequent tags in its description, filters by
    `tags` and works without words. `read_page` gives one `section` and
    names its `sections` and `siblings`. `bundle_overview` replaces
    `bundle_outline` and `list_tags`. `recent_changes` is new.
    `page_links` and `pages_with_tag` are gone. A reload and a health
    tool are not built: the application builds the index, and
    `list_bundles` shows the state. Determination GI.
82. **Every account sees every comment, and a layout for oneself**
    (2026-12-13): the user asked that every user sees all comments, and
    that users choose a layout while only the admin changes the layouts.
    For both the admin decides whether guests may too, and the default is
    signed-in accounts only. Determination GP.
83. **Comments on the fields of a concept** (2026-12-14): the user asked
    for a way to comment on a concept that works like the comments on
    paragraphs and images. Of three proposals (the fields of the panel
    "Concept" as places, comments for every copy of a concept, a single
    button in the panel) the user chose the first. Comments stay with
    their bundle as in decision 62. Determination GS.

84. **Semantic retrieval, built in the slim form** (2026-12-14): the
    user asked for an own proposal in place of the first one for
    retrieval over MCP, with other embedding models usable later through
    the configuration and without a switch in the interface, and then
    answered its four open questions one by one. The files of the model
    are fetched at the first start and not baked into the image. The
    search of a reader answers whole questions too, as the MCP tool does
    since determination GU. The settings show one line with the state of
    the semantic search, read only. The semantic search is built without
    a threshold: the comparison with the lexical search is run for
    information and does not decide the build. The proposal is
    `context/rag-slim-proposal.md` on the branch `docs/rag-proposal`.

85. **The head of a reading page, reading mode and the quickstart**
    (2026-12-14): the user asked for a second look at the reading page
    and accepted the five recommendations D1 to D5 of `OptimizeUI3.md`
    ("I accept the 5 proposals"). The tags stay directly under the title
    as in decision 54, and the type becomes the first chip of their row
    in place of a row of its own, still linked as in decision 25. The
    button to feature a bundle stays visible beside the bookmark as in
    determination GR. The two rows of actions of the head become one.
    Whether Tide goes is decided apart from the plan and stays open, so
    Tide remains as in determination GO. Reading mode of determination
    GN is removed, and below 1024 pixels the site header and the bar of
    the bundle leave on scrolling down and return on scrolling up. The
    sections "Next" leave the eight pages of `henniokf-quickstart` that
    end with them. Determination HA.

86. **Plugin distribution** (2026-12-15). Keep authoring in a separate
    Editor. At migration approve the existing public plugins once and
    freeze the marketplace name. Start unversioned plugins at 1.0.0
    and increment the patch for approved changes. Keep five approved
    versions. Defer a Git marketplace for Codex. See section 9 of
    [the specification](../plugin-distribution.md).

87. **No relics, plugins only after approval** (2026-12-15). The user:
    the application is not in productive use yet, and whatever exists
    only as a relic can go. Asked how far, the user chose to remove the
    export without approval as well. So the viewer offers a plugin only
    after an admin approved it, also on one's own computer and on the
    VPS. Gone are the switch `OKF_PLUGIN_RELEASES` with its three modes,
    the report and the batch import of the plugins of before, the
    matching of old names, and the cache for stores of an older format.
    This replaces "at migration" in points 1 and 3 of decision 86: there
    is no migration, the first approval freezes the name of the
    marketplace. It also replaces the second half of HF and all of HJ.

88. **The admin decides which bundles guests and users see** (2026-12-15):
    the user asked that the admin can set which bundles guests and users
    may see, with agents treated like users. Determination HO.

89. **A start page for each bundle** (2026-12-16): the user asked for a
    start page of a bundle that leads into the content through the
    contents and the maps and groups every action that concerns the bundle
    as a whole, the featured bundle included. Graph, tags, types and
    findings belong there and leave the column beside the contents ("Yes,
    away from there"). Every page links to the start page, in the
    breadcrumb or with a small button. The user accepted the four
    recommendations of the concept: the root `index.md` is read under
    `/bundles/<slug>/read` as the first page of the contents, a library of
    one bundle opens on its start page too, the bundle is featured only on
    its start page, and the comments of a bundle are reached through
    `/comments?bundle=<slug>`. This replaces the part of decision 85 and
    determination GR that keeps the button to feature a bundle in the head
    of a reading page. Determination HP.

90. **Layouts for mixed libraries** (2026-12-16). The user wants modern
    designs that suit different bundles. Retire the warm cream palette
    and avoid tying the layouts to the espresso machine manuals.

91. **Tide is removed** (2026-12-16). The user asked to delete the layout
    Tide. Its token block, its start page, its illustration and its texts
    go. The labels the other start pages shared with it stay under
    `libraryHome`. A saved choice of Tide falls back to the default, and
    a custom variant on the base Tide no longer passes the schema and is
    skipped. Determination GO is void.

92. **No bookmarks in the viewer** (2026-12-16): the user: remove the
    bookmarks, they are not needed, a reader uses the bookmarks of the
    browser. The button in the row of actions of a page, the button in the
    banner of the bundle in focus, the bookmarks on the start page of a
    bundle and and the list "Private bookmarks"
    under Favorites are gone. The reading history stays. This replaces
    the bookmark of determination GN. Determination HT.

93. **A slimmer start page of a bundle** (2026-12-16): the user found the
    section "Manage" too complex, only featuring the bundle matters, and
    a folder chip did not say that the bundle lies in that folder. The
    user asked for a thought through concept, then agreed: the path from
    the library through the folders replaces the chips on the start page
    of a bundle and on its reading pages. The picture of a banner always
    goes, in every layout, since it only takes room: the photo or cover
    in the head of the start page of a bundle and the picture of the
    bundle in focus on the home page. The search and the summary line
    of the library start page are good and serve as the model. The
    visibility, the folders, the sources and the approval of plugins stay
    in the settings. This replaces the photo of determination HU.
    Determination HV.

94. **No banner in the heads** (2026-12-16): the user meant the banner of
    the head with decision 93, not only the picture of the bundle in
    focus. The head of the library start page loses its artwork in every
    layout, and the head of a bundle start page its coloured panel and
    artwork. Both heads stand on the page with a label, the title and the
    search, followed by the summary line. The bundle in focus stays a
    dark strip without a picture. The artwork stays only in the previews
    of the layouts under Settings.

95. **Folder photo on the cards of the start page** (2026-12-16): the
    user: folders on the start page get the folder picture, as in the
    administration, in place of the icon. A folder card shows the cover
    image of the folder, else the photo `/illustrations/folder.webp`, in
    every layout. Bundles without a cover keep their symbol.

96. **A new look, one layout** (2026-12-17): the user found the viewer
    ugly and the start page of a bundle dull, and asked for a really
    good interface. The colours of the viewer stay. The tiles of the
    start page are tidy tiles without a frame, with a large image, a
    small label, the name, a short accent rule and the description. The
    start page of a bundle gets a head with a picture and a column
    beside the contents. Every other layout is thrown away. This
    replaces decision 95 and the pages of decisions 90, 93 and 94.

97. **Folder tiles show the folder picture, for good** (2026-12-17). The
    user, after seeing collages of covers on the folder tiles: "once and
    for all", a folder on the start page shows the image set for the
    folder, else the folder picture `/illustrations/folder.webp`. No
    collage, no drawn cover, no symbol and no other placeholder, on any
    page and in any later redesign. In the same message: a bundle in
    focus must not take half the screen. It is a compact card in the
    head of the start page, beside the search. It shows the title and
    the description, and the example of a search is left out while a
    bundle is in focus.

98. **No search field on the start page, the bundle in focus as the
    head** (2026-12-17). The user, after three proposals for the head:
    the search field of the start page goes away entirely, the magnifier
    in the bar is the search, and it stands before the gear. A bundle in
    focus is shown at the top in place of the head, otherwise the normal
    head with the title of the library stands there, with a picture in
    the style of the cover of `introducing-henniokf` (generated on
    request, `public/illustrations/library.webp`), and the icon of the
    application follows that style: a steel folder with a walnut tab on
    a dark ground (`public/icons/`, `public/favicon.ico`). This replaces the
    card of decision 97. Determined by Claude and unconfirmed: the cover
    fills the head under a dark veil, and a folder page and the start
    page of a bundle keep their own search fields, which search only
    that folder or bundle.

99. **No block above the contents of a reading page** (2026-12-17). The
    user: the section before "Contents" can go. The title of the bundle
    with its link and "Contents by" are removed. The breadcrumb leads to
    the bundle, and the cards of the maps on its start page open a map.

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

104. **A bundle is the admins' until it is released; no reading history**
    (2026-12-19). The user: the default level of a bundle is Admins only,
    not Everyone; an admin releases a bundle explicitly. The reading
    history goes completely: it only adds complexity and has no use. This
    replaces "Everyone (the default)" of decision 88 and the reading
    history that determination HT kept. Asked how the bundles on the VPS
    fare, the user chose that the existing bundles stay visible: they keep
    their level, only bundles that come later start at Admins only
    (determination IC).

105. **A second layout, modern and playful** (2026-12-19). The user:
    "mach ein zweites Layout mit eigenen Images. Es soll modern und etwas
    spielerischer sein". A second layout with images of its own stands
    beside the current one, which stays the default and unchanged. This
    relaxes the "one layout" of decision 96 for exactly this variant.
    Determination ID.

106. **The espresso machine bundles are reviewed** (2026-12-20). The user:
    "setze die Kaffeemaschinen Beispiel Concepts auf geprüft durch mich.
    Nimm als Datum den 15.12." Every page with front matter of the seven
    bundles `fina-*` carries a `verified` event of the user dated
    2026-12-15, so the viewer shows them as Human-reviewed. Determination IE.

107. **No outside UI component library** (2026-12-20). The user asked why
    the viewer has none. Claude answered that decision 6 and determination
    O give the packages their own components with semantic classes
    `okf-*`, that Playground restyles the viewer through those classes with
    CSS alone, and that a library writing utilities into the markup, such
    as shadcn/ui, would take them away. Claude recommended staying with
    the own components and taking single unstyled primitives, such as
    those of Radix, only where a widget needs them, with classes `okf-*`.
    The user agreed ("Ja"). Determination IF documents it in
    `manuals/okf-ui-components`.

108. **Bundles are visible by default, strict on request** (2026-12-21).
    The user: "Per default, sind alle bundles sichtbar. Der Admin kann sie
    auf unsichtbar stellen. Wenn der Config-Wert VISIBILITY_STRICT=true
    gesetzt ist, soll das Verhalten so wie heute bleiben." A bundle the
    admin has not set is seen by everyone. `OKF_VISIBILITY_STRICT=true` keeps
    the rule of decision 104: a new bundle stays with the admins until an
    admin releases it. This replaces the default of decision 104 and
    keeps its removal of the reading history. Asked about the VPS, the
    user: "alle bundles auf dem VPS sollen sichtbar sein. Den VPS auch
    aktualisieren". Determination II.
109. **MCP reads without a key, on request** (2026-12-21). The user: "Ich
    möchte, dass lesende MCP Zugriffe auch ohne Token funktionieren. Wie
    bei OKF_VISIBILITY_STRICT soll das aber einstellbar sein." The name
    `OKF_MCP_PUBLIC` the user confirmed ("der name passt"). With
    `OKF_MCP_PUBLIC=true` a request to `/mcp` without an `Authorization`
    header is served as a guest: the bundles of the level everyone, the
    reading tools, no comment tools. Without the setting nothing changes.
    Determination IJ.
110. **The page about the viewer lists every feature, and a language model
    can install it** (2026-12-22). The user asked to bring the info page of
    the web application up to date with all features, and that a language
    model with the link to the application can check the requirements,
    install it locally and, ideally, ask which features to switch on.
111. **Releases with tests on Windows** (2026-12-22). Asked whether a
    release should be automated (tests, images for `amd64` and `arm64`,
    the release itself), the user: "Ja. Und ich möchte beim Release auch
    Tests mit windows. Es soll dort auch per node.js installiert werden
    können. Die Tests sollen aber nicht bei jedem Push auf Main erfolgen".
    Determination IL.
112. **MCP answers carry web addresses** (2026-12-22). A client had linked
    pages with `okf://`, which its interface blocked. The user agreed to a
    field `url` in the tools, the rule in the instructions of the server
    and in the skill `okf-reading`. Determination IM.
113. **A folder has an optional description and image in `library.json`**
    (2026-12-22), as the user asked. The library file knew both fields
    already. Determination IN.
114. **The optimization plan, backup first** (2026-12-22). The user agreed
    ("ja") to build priority 1 of `Optimierungen.md`, every setting in the
    backup, and the first change of priority 2, and to keep the plan with
    its corrected state on `main`. Determination IO.
115. **The rest of the optimization plan** (2026-12-22). The user wants to
    do the optimizations before other work ("Ich will erst die
    Optimierungen machen"). Priority 3 is the first of the remaining ones.
    Determination IP.
116. **The status page shows a build of the index** (2026-12-22). The user
    chose the row "New index" with the time it began over a page without
    it. It stands there only while a build runs.

## Determined by Claude, confirmed

Confirmed by the user with decision 10 (A to S), decision 15 (Y to AM)
and decision 14 (AN to AS); T to X moved up as decisions 8 and 9.

On 2026-12-06:

- **A. The scope `@okfmono`.** The packages are named `@okfmono/okf`,
  `@okfmono/okf-index`, `@okfmono/okf-react`. They are private and not published.
- **B. Three packages, cut along dependencies.** The reading core needs
  only Node and the Markdown and YAML libraries; the index adds SQLite;
  the React components sit on top. What belongs to
  one application stays out: environment and root directory, accounts and
  roles, routes and pages, Git sources and the sync, records (folders,
  comments, ratings, tags), the type library, style variants, the graph
  view and the agent interface (MCP). Each depends on an application's
  storage or permissions; a later package may take one of them once a
  second application needs it.
- **C. Source packages without a build.** `exports` points at the
  TypeScript files; each module is a subpath (`@okfmono/okf/resolve`),
  there is no barrel file. Applications compile the packages along
  (`transpilePackages` in Next.js).
- **D. The index is configured, not tied to an environment.**
  `configureIndex()` names the index file, where a bundle lies and,
  optionally, the addresses of pages, media and bundle pages; the defaults
  are those of `@okfmono/okf/addresses`. The views of a reading page
  (`view.ts`) belong to the index package and define their own types of
  the table of contents.
- **E. Labels as sections.** The OKF components take `t: OkfLabels`, the
  sections `reading`, `trust`, `markers`, `contract` and `findings` in
  English (`okfEn`) and German (`okfDe`). An application spreads them into
  its own dictionary.
- **F. License Apache 2.0**, with `NOTICE` naming the copyright holder and
  the third-party fixtures.
- **G. The lock file is made with npm 11**, because npm 10 fails without
  one (`context/memory.md`); `npm ci` works with both.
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
- **O. The style sheet is `@okfmono/okf-react/styles.css`** for Tailwind
  CSS 4, a peer dependency. It holds `@source "./"`, the tokens in `@theme`
  and the rules of the classes `okf-*` in `@layer components`. The markup
  keeps semantic class names, not utilities; only `sr-only` stays a
  utility.
- **P. The tokens are named `okf`** (`--color-okf-*`, `--font-okf-*`,
  `--radius-okf*`, `--spacing-okf-anchor`), so they meet no token of an
  application. Their defaults are a calm light palette in `oklch`; the
  fonts are system stacks, no font files ship.
- **Q. The components take data, not queries.** `LinkedFrom` takes the
  edges and a function `page`; the navigation takes `pageNavigation()`;
  the search parts take the `SearchResult` and functions `href` for the
  addresses. The state of a search stays in the address: the facets are
  fields of the application's form (method GET), the bundle filter and the
  paging are links.
- **R. `pageLink()` and `pageNavigation()` in `@okfmono/okf-index/view`**
  give a page as title and address and the navigation of a page (bundle,
  trail without the page itself, previous and next in the order of the
  outline, the position).
- **S. `SourceList` names a token variable and says whether it is set**,
  which the application tells it with `tokenSet`; the value never reaches
  the component. The error of a source stays English (`lang="en"`), as does
  the text of a finding.

Y to AB were withdrawn by decision 21.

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
- **AJ. Start page:** folders of the top level, then the bundles in no
  folder; folder pages with the way back and a search in the folder and
  its subfolders; on a page of a bundle the folders it stands in.
- **AK. The addresses:** `/bundles/<slug>` with `/read/<route>` (the
  graph moved to `/graph`, see AS), `/folders/<id>`, `/media/<slug>/<file>`,
  `/folder-image/<id>`, `/api/graph?bundle=`, `/search`, `/about`.
- **AL. Images of tiles:** a folder shows its own image (JPEG, PNG or WebP
  by its first bytes, at most 10 MB) or `folder.webp`; a bundle its cover
  or `bundle.webp`. Both photos lie in `public/illustrations/` of the
  application, not in a package.
- **AM. A change of folders or title needs no new index;** only a change
  of the sources or their versions builds one. When the library file
  cannot be read, the last state stays and the page about the library
  says why.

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
- **AP. Tags come from the front matter,** read only: normalized to
  lowercase with single spaces, counted per page once. `tag-model` in
  `@okfmono/okf-index` holds the pure part (types, `normalizeTag`,
  `cloudStep` with five steps on a logarithmic scale) so that
  `@okfmono/okf-react` can import it without SQLite; `tags` holds
  `tagCloud()` and `pagesWithTag()`.
- **AQ. The components** `TagCloud` and `TaggedPages` in the module
  `tags` of `@okfmono/okf-react`, labels in the section `tags`; `HeadLine`
  links the tags of a page when it gets `tagHref`.
- **AR. The addresses of tags:** `/tags` over every bundle, with `?bundle=` for
  one or `?folder=` for a folder and its subfolders, kept on the way to
  `/tags/<tag>`; a tag on a reading page of the library leads to its
  pages in that bundle. A tag no page of the scope carries is 404.
- **AS. The graph of the bundle viewer** moves from `/bundles/<slug>/graph` to
  `/graph?bundle=<slug>`, reached from the header with a choice of the
  bundle (the first by title without one); a graph still never leaves
  its bundle (decision 8). The header has "Graph" and "Tags".

AT to BG were withdrawn by decision 17.

- **BH. Better Auth 1.7.26 exactly,** with `@better-auth/api-key` and
  `@better-auth/passkey` 1.7.26, and `@better-auth/core` 1.7.26 and
  `@better-auth/utils` 0.5.1 held by `overrides`: newer patch versions
  of the plugins need a newer core than `better-auth` 1.7.26 brings, and
  two cores break the types and the plugins.
- **BI. The permissions:** `read` for everyone; `account` for every
  signed-in role; `comment` for user and admin; `moderate` and `users`
  for admin; `mcp` for agent. An agent may sign in on the web for its own
  account, but neither comments nor manages.
- **BJ. The first admin** only on the page to sign in while there is no
  account, with `OKF_SETUP_TOKEN` compared in constant time; without the
  variable the page says so and offers no form. `OKF_ADMIN_*` is gone.
- **BK. The environment of the accounts:** `OKF_URL` (main address,
  host of passkeys; the address of the development server without it),
  `OKF_AUTH_SECRET` (at least 32 characters, else generated in
  `users/secret` with mode 0600), `OKF_SIGN_IN_LIMIT` (30 per minute and
  address by default).
- **BL. The database** `users/users.sqlite` in `OKF_DATA`, with the
  tables of Better Auth and the table `comment`; the author of a comment
  is the id of the account, without a foreign key.
- **BM. Accounts:** usernames of 3 to 30 characters (lowercase letters,
  digits, dot, underscore), passwords of at least 10, names of at most 80;
  no self-registration; the last admin who is not banned can be neither
  deleted nor banned nor demoted; an admin cannot ban or delete the own
  account in the user management.
- **BN. API keys** only for the role agent, prefix `okfa_`, without the
  library's rate limit, shown once; the user management lists name and
  start of each.
- **BO. The MCP endpoint `/mcp`,** POST only: an API key of an agent
  (401 without one or with a session only, 403 for another role), 503
  without an index, 413 above 16 MB; the protocol 2026-07-28 with the
  skills through `createMcpHandler` (`legacy: "reject"`,
  `responseMode: "json"`), the revisions of 2025 through a transport
  without a session per request; GET and DELETE 405. The transport
  HTTP+SSE of 2024-11-05 is not served. The tools, the resource and the
  skill `okf-reading` stay as they were.
- **BP. The addresses:** `/sign-in`, `/account`, `/users`,
  `/api/auth/[...all]`, `/mcp`; the accounts in the header of every page,
  the comments below every reading page. A guest at a closed page goes to
  sign in and back; a role without the permission to the start page.
- **BQ. The split into packages:** `@okfmono/okf-accounts` (Better
  Auth, roles), `@okfmono/okf-comments`, `@okfmono/okf-mcp` (the handler
  with an `identify` of the application) without a framework; the client
  components and `authClient` in `@okfmono/okf-react`, with the actions
  passed in; `@okfmono/okf-next` with the environment, the actions, the
  routes and the pages. Messages of the library are not shown; an
  unexpected error says "That did not work."
- **BR. Comments** stay as determined in AY and AZ before: seen by
  signed-in users and admins only, plain text of at most 4000 characters,
  changed by the author, removed by the author or an admin, with
  `refresh()` before the redirect back to the page.
- **BS. The search field with suggestions stays in the header as a
  field**, as it was here, and gets the behaviour of the field with
  suggestions it is ported from: up to eight titles after 150 ms, the
  arrow keys, Enter, Escape, a click outside. It does not become a
  magnifier that opens a panel. An option holds no link (axe:
  nested-interactive); a click on it opens the page.
- **BT. `/api/search`** gives the search as JSON as
  well, not only the suggestions (`suggest=1`), as the route it is ported
  from does; open to everyone, messages in English.

- **BU. A package of its own, `@okfmono/okf-styles`,** holds the model of
  the variants, the font catalogue, the font files, the two style sheets
  and the storage, without React and without Next.js; the choice and the
  editor are components of `@okfmono/okf-react`, the routes and pages are
  in `@okfmono/okf-next`, so that every application gets them.
- **BV. The tokens of a variant are the tokens `okf`** of the shared style
  sheet: a colour group sets several tokens (`ink` also the text, `accent`
  also the colour of machines and the soft accent), the radius gives the
  three corners (a third, two thirds, all), and two tokens are new:
  `--leading-okf-body` and `--container-okf-prose`. The OKF variant equals
  the tokens of the components, so nothing changes without a choice.
  Left out of what is ported: the colours of warnings (there are no
  warning blocks here), the colour of labels, the font of controls and a
  subtitle in the header.
- **BW. A permission of its own, `styles`, for the admin alone;** the
  routes that write take a session, not an API key, and answer 401 and
  403.
- **BX. Where it lies:** the custom variants as `<id>.json` and the choice
  as `.chosen` in `styles/` of `OKF_DATA`; `OKF_STYLE` names the variant
  that applies while the admin has chosen none; without it OKF. At most
  50 custom variants; JSON bodies of at most 1 KiB and 8 KiB.
- **BY. Fixed addresses:** `/style.js`, `/api/style`, `/api/styles`,
  `/api/styles/<id>`, `/settings/styles` and `/settings/styles/customize`,
  the same in every application (`STYLE_PATHS`, `STYLE_API`); the way to
  the choice is "Layout" in the menu of the account.
- **BZ. Texts of the shell:** only the name in the header (at most 40
  characters, not empty) and the text of the footer (at most 160, may be
  empty). They are one line, never part of the script, and are rendered by
  the server as text into places marked `data-shell`.
- **CA. Reading widths** narrow, normal and wide are 40, 48 and 56 rem;
  the reading page uses `max-w-okf-prose` in place of `max-w-3xl`.
- **CB. The font files lie in the package** (`packages/okf-styles/fonts/`,
  from the Fontsource packages 5.3.0, with their SIL OFL 1.1), and
  Tailwind rewrites their addresses at the build; no package of fonts is
  a dependency.
- **CC. The browser tests of the style variants** run in a Playwright
  project of their own after all others, one after another, because a
  choice changes every page; they leave OKF chosen.

Confirmed with decision 34 (2026-12-08):

- **EC. Comments in the MCP tools** (decision 33): four tools,
  `list_comments` (by bundle, page and state, open by default, at most
  50 with `offset`), `get_comment`, `comment_on_page` (a new comment on
  the whole page only, since an agent knows no anchors of the rendered
  page) and `reply_to_comment`; archiving and reopening are no tools.
  The agent acts as its own account: its name stands at its comments.
  The role agent gains `comment` and a new permission `review` (see and
  answer every comment, without archiving), which the admin has too;
  `moderate` now only archives and reopens. So an agent signed in on the
  web may comment there as well. `@okfmono/okf-mcp` stays free of the
  accounts: the application hands over a function from the caller to a
  store (`OkfMcpOptions.comments`), the caller carries the account in
  `account`, and the server is built per request for its caller (in
  `authInfo.extra` for 2026-07-28). Comments on a bundle outside
  `bundles` stay hidden. The instructions, the skill `okf-reading` and
  `/agents.md` name the tools; `/agents.md` adds the rule to comment only
  when the user asks.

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

Confirmed with decision 38 (2026-12-08):

- **EE. Alerts in the colour of their kind** (decision 37): the bundles
  write a box as an alert of GitHub, a blockquote whose first line is
  only `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`,
  so that GitHub shows it in colour too and any other reader a plain
  blockquote. `OkfMarkdown` shows it under the title of its kind in the
  language of the UI (Note/Hinweis, Tip/Tipp, Important/Wichtig,
  Warning/Warnung, Caution/Vorsicht): note blue (the accent), tip green
  (the colour of human-reviewed), important purple, warning amber,
  caution red, from the existing tokens. A marker with text after it on
  the same line is no alert, as on GitHub. The handbooks rename their
  boxes to the kinds: Tip stays, Remember becomes Important, Warning
  stays, Technical stuff becomes Note.

On 2026-12-08, confirmed with decision 41:

- **EF. "Search in"** (decision 39): the choice is any number of folders
  (each with its subfolders) and bundles, as `folder` and `bundle` in the
  address, repeated; none means every bundle, several look in all of them
  together. It stands as chips with a cross and "Choose", a list with
  boxes, under the field of the header (on a page of a bundle that bundle
  chosen at first, on a folder page that folder) and on the search page,
  where a change sends the form at once and each bundle shows its hits.
  It replaces the box "Search only this bundle" and the row of bundles of
  the search page (`BundleFilter` stays in the package). The counts per
  bundle of `search()` now come before the set of bundles, so that they
  show every bundle. The suggestions keep to the same choice. An unknown
  folder answers 404 at `/api/search`, as before.

- **EG. The screenshots of the handbooks** (decision 40): taken by
  `apps/bundle-viewer/scripts/manual-screenshots.mjs` from the viewer on
  the library of the examples, in English, at 1280 pixels (one at the
  width of a phone), as PNG in `images/` of each handbook that uses them
  (the two bundles stay independent, so a picture may stand twice), with
  placeholders for the paths of the computer and a covered API key; no
  caption beyond the alternative text. 28 pictures in the manual, 17 in
  the quickstart; the installation with Docker has none, since the Docker
  Manager and a terminal are outside the viewer.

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

- **EI. The backup service** (from a review, 2026-12-08): old archives
  are removed only after a backup that succeeded and was checked; while
  backups fail, all stay. `--once` runs one backup and exits with 1 when
  it failed, for the workflow and the tests. The workflow "Image" runs
  the service so against the data directory of the started image,
  restores the archive into a fresh directory and starts a second
  container on it without `OKF_LIBRARY`; the restore of accounts,
  comments with replies and the library is checked in
  `tests/backup.test.ts`, since an account in the workflow would need the
  setup by hand. A second copy on another machine is not built: its
  target is for the user to choose.

- **EJ. Comments paged by the database** (from a review, 2026-12-08):
  `pageOfComments()` counts with `COUNT(*)` and pages with `LIMIT` and
  `OFFSET`, the replies only of that page; `commentChoices()` gives the
  bundles and authors of the filters (the name of the latest change of
  each). A set of bundles goes to SQLite as one JSON array
  (`json_each`). `CommentsPage` takes `bundleTitle` for the names of the
  bundles among the choices. `McpCommentStore.list` takes the bundles,
  `limit` and `offset` and gives `{ total, comments }`. An index
  `page_comment_changed` on `(changed, id)`.

- **EK. The lasting identity of a page** (decision 42): the index gives
  it, without writing into a bundle: the bundle as `dir:` and its
  `directory` (the source id, or `<source id>/<name>` in a collection),
  which does not depend on the order of the sources; the page as
  `route:` and its route. The prefixes leave room for `id:<id>` from the
  profile of decision 42. Renaming a source changes the identity of its
  bundles. `@okfmono/okf-comments` does not import the index: the
  application hands over a `PlaceResolver` (`identityPlaces` of
  `@okfmono/okf-next`, set in `configureInstance()`). Comments get the
  columns `bundle_ref` and `page_ref` beside `bundle` and `route`, which
  keep the address of writing; the table `rating` is rebuilt with the
  key account, `bundle_ref`, `page_ref`. Records of before, and records
  written while the index did not know the bundle, carry
  `slug:<slug>`; `adoptPlaces()` gives them the lasting identity at the
  setup of the instance and after each build of the index, where the
  index knows the slug, and they are found by their address until then.
  A record whose bundle is gone keeps its address and stays.

- **EL. A place found again by its excerpt** (decision 42): in the
  browser, when the element ID of a comment is not on the page, the
  places of the same kind are compared with its excerpt by the trigrams
  of their normal text (Dice coefficient); the best one counts when it
  reaches 0.6 and leads the second by 0.1. An image is found only by the
  same file name. Otherwise the comment stands with the page as a whole,
  marked "Place no longer found" with its excerpt, as before. The stored
  element ID is not changed; the place is found anew on each visit.

- **EM. The panel of a page** (decision 43): the button is called
  "About the page" ("Zur Seite"), the views "Details" and "Graph", the
  pin "Pin" and "Unpin" ("Anheften", "Lösen"); the button of the
  contents in the reading bar is called "Contents" ("Inhalt"), its
  accessible name stays the long one. The panel can be pinned from a
  width of 90rem (1440px) on; pinned, it is 20rem wide and the view
  widens from 75rem to 97.5rem, so that the text keeps at least about
  44rem; below that width a pinned panel lays over the page when opened.
  Over the page it is at most 28rem wide, 92% on a phone, a modal
  dialog with the focus inside. Open holds for one address; the view is kept
  from page to page (decision 44), and a footnote or badge that points
  into the details opens "Details"; pinned is kept in `localStorage`. "Details" holds the head line (type,
  resource, tags, last changed), the sources, the provenance, the
  contract card, "Linked from" and all front matter; at the head stay
  the type, the title, the description, the badges, the notice of
  staleness and the banner of a deprecated page, which moves from the
  top of the body to the head. The details stay in the document while
  the panel is closed, so that a footnote to a source and the tier badge
  open the panel at their target. On a phone "Page n of m" is left out
  of the reading bar below 640px, and the breadcrumb leaves out the
  bundle, which the bar names. The header keeps its width while the
  panel is pinned.

On 2026-12-08, confirmed with decision 46:

- **EN. The search page** (decision 45): the order is the field, "Search
  in", the count with where it looked ("12 results in Machines and Lamp
  Manual", "all bundles" without a choice, the names joined as a list of
  the language), the chips of the filters set, then "Filter". "Filter" is
  a `details` without script, closed at first, named "Filter (n)" with n
  filters set, its fields sent by "Apply" or by "Search". A chip is a
  link to the same search without that filter, from the first page; with
  more than one filter "Remove all filters" stands beside them. With no
  hit two ways are offered, each with the number of its hits and only
  where that number is above 0: "Search all bundles" (without `folder`
  and `bundle`, with the filters) where a choice is made, "Search without
  filters" (with the choice) where filters are set; the first one stands
  out as the main action. Each costs one more search of the index, only
  after no hit.

On 2026-12-08, confirmed with decision 47:

- **CD. The descriptions for agents** are ported as they are: `/llms.txt`,
  `/agents.md` and `/openapi.json`, open, without data, with the base
  address of the request. The pure part (`contract`) and the routes
  (`contract-route`) are in `@okfmono/okf-next`, the text of `/agents.md`
  in `@okfmono/okf-mcp` (`agents`), as a function with the name of the
  application and of the server instead of a page of a documentation.
- **CE. The variable of the key** an agent is asked to set is named after
  the server: `OKF_BUNDLE_VIEWER_KEY`.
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

- **CT. Ratings are kept per page** in `@okfmono/okf-comments`
  (`ratings.ts`), keyed by account, bundle and route like the comments,
  in a table `rating` of the database of the accounts; the earlier
  application rated the information object of its knowledge base bundle,
  which does not exist here.
- **CU. The stars are set through a server action** of the application,
  bound to the page, instead of the routes `/api/ratings` of the earlier
  application; the action answers the new state or null.
- **CV. The average and the count of a page are open to everyone,** a
  guest included; only a user and the admin set stars, through a new
  permission `rate`. An agent does not rate.
- **CW. A rating keeps the title of its page** from the moment of rating,
  so that `/favorites` can still name a page that left the index; such a
  page is marked "no longer there" and has no link.
- **CX. `/favorites` lists only the own ratings,** from four stars on by
  default, with a slider from one to five that keeps `min` in the
  address; there is no view of the ratings of all accounts.

- **CY. The image holds the bundle viewer**, built from
  `docker/Dockerfile`; Compose, backup and workflow are written for it.
- **CZ. The bundle viewer builds with `output: "standalone"`** and the root
  of the workspace as `outputFileTracingRoot`; `next start` keeps working
  with a warning, as in the earlier application.
- **DA. The container listens on port 3000** and keeps its data in
  `/data`, as the user `node` (UID 1000); the data directory on the VPS
  defaults to `/srv/okf-bundle-viewer`, the container and the Compose project
  are called `okf-bundle-viewer`.
- **DB. A new instance starts with an empty library**
  (`docker/library.json`, without a title, so the header shows the name
  of the application); the example bundles lie in
  the image and are chosen with `OKF_LIBRARY=/app/examples/library.json`.
- **DC. The tokens of Git sources come from `docker/sources.env`,**
  optional, through `env_file`, so that a new source needs no change of
  the Compose file.
- **DD. `docker/compose.traefik.yml` brings a Traefik** for a VPS that has
  none, with the names the bundle viewer expects by default; the earlier
  application assumed one was there.
- **DE. The workflow "Image" publishes to the registry of the owner** of
  the repository as `okf-bundle-viewer`, named from
  `github.repository_owner`, and runs the backup against the started
  image before it publishes.
- **DF. `INSTALL.md` lies at the root**, beside `README.md`, in English
  like every file of the repository.

- **DG. `OKF_BUNDLE` comes before `OKF_LIBRARY`** (decision 21): the
  image sets `OKF_LIBRARY` by default, so one bundle named for a container
  must win. Both seed only a data directory without `library.json`.
- **DH. The source of `OKF_BUNDLE` has the id `bundle`**: a zip source
  for a file ending in `.zip`, otherwise a directory source with the
  layout `bundle`.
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

- **DL. The service `data-owner` in `docker/compose.vps.yml`** runs as
  root before every start of the bundle viewer and gives the data
  directory (not its content) to UID 1000; the viewer waits for it with
  `service_completed_successfully`. So no `chown` by hand is needed, and
  the Docker Manager of Hostinger, which runs no command on the VPS, can
  install it. `INSTALL.md` describes that way in its last section.

- **DM. What of the layout is taken over** (decision 23): the width of
  the frame 75rem with a margin of 1.5rem, the translucent sticky header
  with the name on the left and on the right the search field, the muted
  links, the account and "EN | DE", the footer in one monospaced line;
  the reading view as `ReadingLayout` in `@okfmono/okf-react` with the
  column that folds and the drawer, its state under
  `okf-bundle-viewer:toc-collapsed`; the title with the accent rule; the
  reading width 46rem; the rules of `.okf-content` outside every layer.
  The mark beside the name and as icon of the page (`public/icons/`,
  `public/favicon.ico`), at the wish of the user. Left out: a subtitle, the status link in the footer (the admin reaches
  `/status` through the menu of the account), and the menu behind a
  button on a phone: there the header wraps into several lines. The
  buttons of the languages are named "EN" and "DE", the full name as
  tooltip. The browser tests check axe with reduced motion.

- **DN. How the menu and the search are taken over** (decision 24): the
  menu holds Graph, Tags, Favorites (for a user and the admin), the info
  sign to "About this viewer", the gear to a new page `/settings` with the
  pages of the admin as tiles (users, layout, status, sources, folders,
  with the photos of that application), and "Sign in" or the name of the
  account, leading to `/account`; the menu of the account with its
  dropdown is no longer in the header, `AccountMenu` stays in
  `@okfmono/okf-react`. The footer links `/status` for the admin. In place
  of the checkbox "Search the documentation" the search offers "Search
  only this bundle" on a page of a bundle, checked at first; for it
  `suggestions()` takes a bundle and `/api/search?suggest=1` the parameter
  `bundle`. The panel needs JavaScript, as there; the search page itself
  still works without.

- **DO. The concepts of a type** (decision 25): the route
  `/types/<type>` with the scopes of the tag pages (`?bundle=`,
  `?folder=`, none), reached from the type in the head line and from the
  label above the title of a concept, both for the bundle of the page;
  scoped, a link "Show the concepts of this type in all bundles" leads to
  `/types/<type>`. Only concepts are listed (the kind `concept`), the
  type compared as written, as the front matter has it; the list has the
  shape of the pages of a tag (`TaggedPages`); a type without concepts in
  the scope is 404. The heading and the name of the link are "Concepts of
  type {type}".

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

- **DR. The backup as a service** (decision 28): `docker/backup-loop.mjs`
  in the image, run by the service `backup` of `docker/compose.vps.yml`
  (network none, UID 1000), once at its start and then every
  `BACKUP_EVERY_HOURS` (24), into `OKF_BACKUP_DIR`
  (`/srv/okf-bundle-viewer-backup`), kept `BACKUP_DAYS` (14); the same
  parts and the same check as `docker/backup.sh`, which stays for cron.
  It opens the database of the accounts read only from a second process
  and copies it with the backup function of SQLite. `data-owner` gives the
  directory of the backups to UID 1000 as well. No copy to another
  machine: the snapshots of Hostinger or a fetch of the archives.
- **DS. The sync after a push** (decision 28): the workflow "Sync" on a
  push to `main` that changes `examples/**` or `knowledge/**`, calling
  `POST /sync` with the repository variable `OKF_SYNC_URL` and the secret
  `OKF_SYNC_TOKEN`; without them it ends green and does nothing.
  `docker/compose.vps.yml` no longer sets `OKF_SYNC_TOKEN` in
  `environment`, where an empty default overrode `sources.env`; it comes
  from `sources.env` or `.env`. The token is made in the browser terminal
  and copied by the user into the secret; it never passes through Claude.
- **DT. The entry to all types** (decision 28): `/types` with the scopes
  of the tags, the types of the concepts as a cloud of the same form as
  the tags (`TypeCloud`, `typeCounts()`), each leading to
  `/types/<type>` in the same scope; "Types" in the menu after "Tags",
  "Types of the bundle" beside "Tags of the bundle", "Types in this
  folder" beside "Tags in this folder", "All types" on the page of a
  type. A concept without a type is not counted.

- **DU. The roles of the comments** (decision 29): the permission
  `comment` (user and admin) writes and answers, and sees only the own
  comments; another's answers 404. `moderate` (the admin) sees every
  comment, answers it, archives and reopens. The roles of the source map
  onto these two: who comments as a reviewer onto user, editor and admin
  onto admin. Nothing is removed and nothing is edited: the earlier
  editing and removing go, a comment is archived.
- **DV. The key of a comment** (decision 29): the slug of the bundle and
  the route of the page, as the ratings, and the element ID of the
  renderer or empty for the page as a whole; the title of the page and
  the name of the author are kept as they were at writing. There is no
  information object and no language here, and no map; the kind
  `warning` goes, because the renderer here makes no warnings of its
  own.
- **DW. The tables** (decision 29): `page_comment` and
  `page_comment_reply` in the database of the accounts, numbered
  comments. The earlier table `comment` becomes open comments on the page
  as a whole, the edited time as the last change, and is dropped.
- **DX. The routes** (decision 29): `GET` and `POST /api/comments`,
  `PATCH /api/comments/<id>` from `comments-route` of
  `@okfmono/okf-next`, only with a session, a body of at most 32 KiB,
  checked without Zod in `model` of `@okfmono/okf-comments`, and in the
  OpenAPI document with the shared routes. The answers carry `reason`,
  the key of the label of the dialog.
- **DY. The place of the mode** (decision 29): the element around the
  rendered body carries `data-comment-body`; `CommentMode` is rendered by
  `PageCommentMode` below the stars only for whoever may comment, the
  speech bubble stands in `HeaderMenu` before the gear and in the narrow
  menu; the mode is kept under `okf:comment-mode` in `localStorage`. The
  styles use the accent colour of the tokens.

- **DZ. The list of all comments** (decision 30): `/comments` with
  `CommentsPage`, for the permission `comment`: a user his own comments,
  the admin every one, the latest change first, as the route of the list
  has it; neither the source of the port nor its archive has such a page,
  so it follows `/favorites`. The filter `state` as links: `open` by
  default, `archived`, `all`. Per comment the page as a link with its
  bundle, the place, the state, author, text and replies; "Open at its
  place" adds `comment=<id>` and the element ID to the address of the
  page, where the comment mode switches on for the visit, opens the
  dialog of the place (with the archived shown for an archived one) and
  removes the parameter. The admin archives and reopens in the list too.
  "Comments" stands in the header after "Favorites" for whoever may
  comment. No filter by bundle or author and no paging.

- **EA. The filter by bundle and author** (decision 31): a form sent by
  GET to `/comments` with two selects, "All bundles" and "All authors"
  first, the button "Filter" and "Reset filter" while one is set; the
  state stays as a hidden field, and the links of the state keep both
  filters. The choices are the bundles (by their title) and the authors
  (by their newest name, the value the id of the account) of every
  comment the account sees, of every state; an unknown value counts as
  no filter. Only the admin gets the author, since a user sees only his
  own comments. The list is filtered after reading every visible
  comment, without a query of its own.

- **EB. Paging in the list of all comments** (decision 32): 20 comments
  to a page (`COMMENTS_PER_PAGE`), with `Paging` of the search
  ("Previous", "Page n of m", "Next") under its own label "Pages of the
  comments"; `page` in the address, a page outside the range shows the
  nearest one. The links of the state, the filter and its reset start at
  page 1; the count above the list names every comment after the
  filters. `Paging` takes only the labels of the search.

- **EO. Comments at their place** (decision 46): the bubble stands for
  the open comments of a place that is found on the page, for every
  account that may comment (only such an account loads comments), in the
  mode and outside it; the page as a whole keeps its button in the bar of
  the mode and has no bubble. It stands beside the first line of its
  place, 6px right of the text where at least 44px are free to the edge
  of the window, else at the upper right corner of the place, in a layer
  the component appends to the body of the page. A click shows the thread
  in the panel of the page on a phone and on the desktop alike: over the
  page, or in place of the views of a pinned panel, with "Back" where the
  panel was open before and "Close" where it was not; Escape closes it.
  The thread has the same parts as the dialog of the mode. A click on a
  place in the mode still opens the dialog. The number after a place in
  the mode gives way to the bubble; the tint of the place stays.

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
- **EQ. The article** (decision 47) lies in `manuals/introducing-henniokf/`,
  beside the handbooks, so that the source `manuals` with the layout
  collection takes it without a new source; it reuses screenshots of the
  handbooks and photos generated earlier for the articles on the
  application, and makes no new image.

- **ER. The keys of the profile** (decision 48): only extension keys
  with the producer `scp`, flat beside the keys of OKF, so that a
  bundle that uses the profile stays valid OKF: `x-scp-profile` (the
  version, quoted, at the root) and `x-scp-lang` (BCP 47, at the root as
  the default and on a page), `x-scp-id` (lowercase letters, digits,
  `-` and `.`, up to 128 characters, unique per bundle and language,
  never reused, kept on a move) and `x-scp-revision` (a whole number
  from 1, raised when the meaning changes; absent counts as 1). The id
  SHOULD be on every concept; translations are pages of the same bundle
  with the same id and another language, and share the revision; split,
  merge and retire use `status` and `superseded_by` of OKF. A reader
  that knows the profile reports findings `scp-...` and never rejects.
  The open questions are in the page "Open questions" of the bundle.
- **ES. The draft as a bundle** (decision 48) lies in
  `manuals/okf-structured-concept-profile/`, beside the handbooks, in
  the folder Knowledge of the library, and uses the profile itself.

- **ET. Parallel bundles related by a bundle id** (decision 49),
  withdrawn by decision 50: the
  root `index.md` of each language version carries the same optional
  `x-scp-bundle-id`, of the form of a concept id, and its own
  `x-scp-lang`; concepts with the same concept id in such bundles are
  translations. A missing concept id is no finding; the finding
  `scp-id-missing` is dropped, `scp-bundle-id-invalid` and
  `scp-bundle-lang-duplicate` are added to the proposal.

- **EU. The form of the URN** (decision 50): a URN of RFC 8141 without
  r-, q- and f-components; ids are equal when RFC 8141 counts them
  equivalent, and in the namespace `uuid` without regard to case;
  `urn:uuid:` (RFC 9562, version 4 or 7, lowercase) is offered where a
  producer has no namespace of its own. The same id in one language in
  two bundles marks copies of one concept, the higher revision wins.

- **EV. The map `x-scp`** (decision 51): its keys carry no prefix
  `x-`; a value that is no mapping gives the finding `scp-not-mapping`
  and the page is read without the profile; a key the profile does not
  define is kept and ignored with `scp-key-unknown`, and a producer adds
  no key of its own to the map. The map is named `x-okf-scp` since
  decision 52.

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

- **EX. The look of the bar and the tags** (decision 54): three equal
  buttons in a grid, an icon above a short word ("Graph", "Tags",
  "Types"), the full name as accessible name and title; the tags as
  chips with a tag icon on the soft accent ground, between the title and
  the accent rule. The tags stay in the head line of "Details" as well.

- **EY. Index and log apart in the graph, without "Apply"** (asked by the
  user on 2026-12-09): `GraphOptions` has `index` and `log` in place of
  `files`; the address takes `index=hide` and `log=hide`, and the older
  `files` still stands for both where they are absent, so that old
  addresses keep working. On `/graph` the three boxes ("Index files",
  "Log", "Pages without links") change the address in place with
  `router.replace()` as soon as one is ticked or cleared, and the server
  draws the graph anew; the box shows the choice at once
  (`useOptimistic`). The button "Apply" remains only inside `noscript`.
  A change costs one query of the index and one new layout in the browser,
  as a click on "Apply" did before.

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

- **FE. How a map is marked and built** (decision 59): `role: map` in
  the block `x-okf-scp` marks a map; the key `role` is reserved for
  further roles. The structure is the first list of the body: entries
  are list items that begin with a link, nested for what stands below
  what, in reading order; the links are ordinary OKF links, so a reader
  without the profile shows a working page. An entry may link a folder,
  a concept or another map, which then stands for its structure; a
  cycle is reported. A change of the structure raises the revision of
  the map. Findings `scp-role-unknown`, `scp-map-empty`,
  `scp-map-entry`, `scp-map-cycle`. In the pages of the profile the
  YAML mapping `x-okf-scp` is now called a "block", so that "map" means
  only the concept. Open: a main map named at the root, entries by id,
  links to other bundles.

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

- **FH. The vocabulary of relations** (decision 60): `contains`
  (`part-of`), `supersedes` (`superseded-by`), `variant-of`
  (`has-variant`), `requires` (`required-by`), `see-also` (symmetric).
  A producer may write either name; a reader turns the inverse around
  and keeps each relation once. A single target may stand without a
  list. A path target must lead to a concept of the same bundle; a URN
  may reach other bundles. `superseded_by: b` on `a` counts as
  `supersedes: [a]` on `b`. No relation for translations: the same id
  in another language says it. Findings `scp-relation-shape`,
  `scp-relation-unknown`, `scp-relation-target`, `scp-relation-cycle`,
  `scp-relation-superseded`.
- **FI. `contains` and maps are independent** (decision 60, confirmed
  by decision 61):
  `contains` describes the matter (what is a part of what), a map the
  reading (order and headings); a map implies no `contains`, and
  `contains` places no page in a map. A reader may offer the `contains`
  relations as a further tree. The alternative, a map as a concept with
  `contains` relations, is named as an open question.

- **FJ. The espresso machines follow decision 62**: a page of the Fina
  S2 shares its id with the Fina S1 only where its text is the same
  word for word; 12 pages do. The 6 pages that differ only in the name
  of the machine got ids of their own, like the 14 that differ in
  content, and each of those 20 names its page of the Fina S1 with
  `relations: variant-of`. This replaces the rule of determination FD
  that ignored the name. `tests/examples.test.ts` checks it.

- **FK. Reading the profile** (decision 63): `scp.ts` of
  `@okfmono/okf`, called by `readBundle()`, which returns `profile`.
  Seventeen codes `scp-...` with the rule "SCP 0.1"; none decides
  conformance. A URN is checked against RFC 8141 without r-, q- and
  f-component, a language with `Intl.getCanonicalLocales()` and kept
  canonical (`de-at` becomes `de-AT`). A map entry whose link leads
  nowhere is left to `link-broken`; one that leads out of the bundle,
  to a URL or to an asset is `scp-map-entry`. A relation whose type is
  unknown or whose target leads to no concept is reported and left out
  of `profile.relations`; the front matter keeps it. A concept with
  neither id nor block takes the language of the bundle. What needs
  several bundles (copies, `scp-revision-diverged`, a revision that
  went down, outdated translations) follows in the index.

- **FL. The profile in the index and on a page** (decision 63, step
  2): a relation whose end is a page also keeps the key of that page's
  concept id, so a relation stated about one copy of a concept shows on
  every copy, in any bundle. An end with an id leads to its best place:
  the bundle of the page shown, then its language, then the highest
  revision, then the order of the sources. The panel "Concept" stands
  first in "Details", before the sources; it shows the id, revision,
  language, the role, and the relations by their name as seen from the
  page ("Has the variant" for the inverse of `variant-of`), a page of
  another bundle with "in <bundle>". `/concept/<id>` prefers the
  language of the reader among the places, then the highest revision; a
  `bundle` in the query wins a tie; otherwise, and with `all=1`, it lists
  every place. The id in the panel links to that list. Copies, "Also
  in" and the warnings across bundles follow in step 3.

- **FM. The scope of the writing rules** (decision 64): they apply to
  text written new or rewritten in the bundles of `manuals/`,
  `knowledge/` and, when written anew, `examples/`, and to `README.md`
  and `INSTALL.md`. Existing text stays unless the task asks for a
  revision of the language. The ban on colons holds for articles only
  (a page of `type: Article` and the other pages of its bundle), as asked
  for the article on the profile. Code, YAML, URNs, warning blocks and
  quotations are not prose. There is no checking program in the
  repository; a `grep` finds the hard errors.

- **FN. The profile across bundles** (decision 63, step 3): the text of
  a concept for `scp-revision-diverged` is its front matter without
  `generated` and `x-okf-scp`, its keys in any order, and its body with
  its line ends normalized and trimmed, compared by fingerprint. The
  finding stands on each copy that differs. A translation is outdated
  when a page with the same id in another language has a higher
  revision, wherever it lies. The index remembers the highest revision
  each bundle (by its directory) showed for an id and language in the
  table `scp_seen`, carried from index to index, so
  `scp-revision-decreased` stays until the revision rises again
  (replaced by decision 67: reported once, then taken over). A
  concept with an id is named `id:<key>#<language>` in the records of
  comments and ratings; records on its route are adopted to it after
  the next build. The panel "Concept" shows "Also in" (copies in the same
  language, with the number of open comments the reader may see) and
  the translations by language code. A page with a higher revision
  elsewhere gets a notice above its body, preferring a copy in its own
  language.

- **FO. Maps as navigation** (decision 63, step 4): a bundle with maps
  shows "Contents by" in the bar of the bundle, with "Folders" and each
  map by title. The choice stands in the address as `?map=<route of the
  map>`; the contents, the breadcrumb, previous and next and the page
  number follow the map, and their links keep the choice. Links in the
  body do not carry it and lead back to the folders. A map entry that
  links another map takes in that map's structure below the entry, once
  on each way. Choosing a map leads to the page shown where the map
  holds it, else to the map page. The example map "Your first espresso"
  (type `Reading path`) is the same in both Fina SCP bundles, with one
  id.

- **FP. Where the skills lie** (decision 65): in `.claude/skills/<name>/SKILL.md`,
  where Claude Code finds project skills, named `vps-deploy`,
  `article-writing` and `scp-bundle-authoring`. They hold no private
  name, domain or id of a machine: the deploy skill finds the machine
  with the connector. The specification, the writing rules and
  `INSTALL.md` stay the ground truth, the skills point to them.

- **FQ. The profile for agents and in the documentation** (decision 63,
  step 5): `read_page` of MCP gives `concept` (id, revision, language,
  role, relations, copies, translations, a page of a higher revision),
  leaving out what lies in bundles the agent may not see; `list_bundles`
  names the profile; `find_concept` and `bundle_maps` are new read-only
  tools; the skill `okf-reading` has a section on concepts with an id.
  The handbook gains the page "Concepts with an id" for guests,
  `knowledge/` the page "The Structured Concept Profile".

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


- **FS. Fixes after the review of the profile** (decision 67): `scp_seen`
  keeps the revision a bundle shows at each reading, not the highest
  ever. A relation between two pages of one concept (two languages) is
  shown on both pages and leads to the page it names, not to the best
  place of the id. On a third page of that concept it is not shown. A
  node of `mapTree()` below a linked map carries the page of that map
  in its id. A version of the profile without quotes keeps the warning
  `scp-version-unknown`, as the profile asks for a quoted string, and
  its text says so. The class `okf-concept` is used by the rule of the
  lists of the panel. A comment or rating on an id the index no longer
  finds is adopted to the page that stands at the address it was last
  seen at (asked for by the user on 2026-12-10). The columns `bundle` and
  `route` of a record on an id therefore follow its page at each
  adoption and are no longer the address it was written at. A record
  whose page is gone keeps its id. A page that moves and gets another id
  in the same build loses its records.
- **FT. Skills and plugins** (decision 68): the page "Skills and
  plugins" of the profile. A skill has any type, its body holds the
  instructions, its OKF `description` says when to use it (SHOULD); it
  names concepts it needs with `requires`. A plugin's skills are the
  targets of its `contains` that are skills; it may contain other
  concepts too; its body holds no structure. A skill raises its revision
  when what an agent does changes, a plugin when it gains or loses a
  skill, not when one of its skills gets a new revision. No new finding
  codes. `@okfmono/okf` knows the two roles (`SCP_ROLES`), so they raise
  no `scp-role-unknown`; nothing else reads them yet.

- **FU. The page of findings** (decision 69): the address is
  `/bundles/<slug>/findings`, with the filter in the query (`severity`,
  `code`). An unknown value chooses nothing. The findings stand by file,
  those of the whole bundle first, and the section of a file has the path
  of the file as its id (`whole-bundle` for the bundle). The bar of a
  bundle gets a fourth button "Findings" and below the buttons the counts
  per severity as a link. A page with findings shows "Findings on this
  page" with their number under its notices. `/about` and `/status` show a
  table of the bundles that have findings and keep the list of the
  findings of the sources, which belong to no bundle. The conformance in
  the table of bundles of `/about` links to the findings too. The count of
  findings on `/status` includes `stale`. The tool of MCP is named
  `list_findings`, takes `bundle` and optionally `severity`, `code` and
  `route`, and answers at most 500 findings with `total`, the counts and
  `conformant`. The application takes the paths of its server out of the
  texts through the option `findingText`. The browser tests read
  `examples/faulty-okf` in their library. The four other faulty bundles
  are tested in Vitest. The pictures of the manual that show the earlier
  list are not taken anew.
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

- **FX. The plugins of the viewer** (decision 72, confirmed by the
  user on 2026-12-10): the export holds for every bundle of the library.
  A bundle with a skill gives one plugin with all its skills, named
  after its slug. A plugin concept gives a plugin `<slug>-<file name>`
  with the skills of its `contains`. A skill carries the concepts of
  its `requires` as `references/`. Links to them lead into the plugin,
  every other link of the bundle to the page in the viewer. The files
  are made at each request from the index. One marketplace per
  instance, named after the title of the library as a slug
  (`okf-viewer` without one), open like the pages. Routes
  `/plugins/marketplace.json` (Claude Code, each plugin an archive with
  its digest), `/plugins/marketplace.zip` (a marketplace directory for
  Codex and for Claude Code from the disk), `/plugins/<plugin>.zip` and
  `/plugins/install.md` (the instructions for an agent), and the page
  `/plugins`. One plugin directory serves both agents, with
  `.claude-plugin/plugin.json`, `plugin.json` and
  `.codex-plugin/plugin.json`. The version is
  `<revision of the plugin>.<number of skills>.<sum of their revisions>`.
  The manifest of Claude Code carries no version, so Claude Code takes
  the digest of the archive. The new package is `@okfmono/okf-plugins`.
  The bundle is `examples/okf-review-skills`, in English, in the folder
  SCP Samples, with the plugin concept "Conformance checks" that names
  two of the three skills. Not checked with the programs themselves:
  the formats follow the documentation of Claude Code and of Codex as
  read on 2026-12-10, and neither `claude plugin validate` nor Codex
  was run on the files.

- **FY. Types in place of `role`** (decision 73, step 1): the names are
  compared without regard to case and without spaces around them
  (`extensionType()` in `extension-types.ts` of `@okfmono/okf`), and only
  a concept counts. Maps are read in every bundle (`maps.ts`,
  `ReadBundle.maps`), and their findings are `map-empty`, `map-entry` and
  `map-cycle` with the rule "OKF-Map" in place of `scp-map-...`. The
  profile is draft 0.2. The reader takes the versions 0.1 and 0.2 and
  applies the same rules to both. The key `role` raises
  `scp-role-retired` (info) on every concept that writes it, in place of
  `scp-role-unknown`, and is ignored. The rule of the codes `scp-...` is
  named "SCP 0.2". The index has schema 4: the column `scp_role` goes,
  the table of the entries of a map is `map_entry`, and a page row says
  what its type makes of it (`extension`). The questions about maps
  moved from `profile` to `maps` of `@okfmono/okf-index`. `find_concept`
  of MCP gives the `type` of a page in place of `role`, and `concept` of
  `read_page` has no `role`. The panel "Concept" shows no role, since the
  head line of a page shows its type. A plugin holds the skills its body
  links and the skills of its `contains`. A skill takes along the
  concepts its body links and those of its `requires`, but no map, skill
  or plugin. So the page of the plugin "Conformance checks" names the
  third skill without a link. The pages "Maps" and "Skills and plugins"
  moved from the bundle of the profile to the new bundle
  `manuals/okf-viewer-extensions`, with their concept ids and a higher
  revision. The map pages of the examples have the type `OKF-Map` in
  place of "Reading path" and "Table of contents", at the same revision,
  since every copy changed alike. The page `unknown-role.md` of
  `faulty-scp` is `retired-role.md`. The checks of maps moved from the
  checklist of the profile to the checklist of OKF in
  `examples/okf-review-skills`.

- **FZ. The register and the switches** (decision 73, step 2): the register is
  `EXTENSION_IDS` in `extensions.ts` of `@okfmono/okf` with `maps`,
  `skills` and `scp`. The reader and the build of the index take the set
  that is on, and the index keeps it. An extension that is off leaves no
  trace: its pages are ordinary concepts of a type the reader does not
  know, and none of its findings is reported. The viewer keeps the choice
  in `extensions.json` of the data directory as the list `off`, so an
  extension added later is on at once. A switch builds the index anew with
  the next request. While `skills` is off, the menu entry, the page and
  the route of the plugins and their lines in `/llms.txt`, `/agents.md`
  and `/openapi.json` are gone. While `maps` or `scp` is off, MCP does not
  register `bundle_maps` or `find_concept`. The skill `okf-reading` of
  MCP keeps its sections on both. The permission is `extensions`, for the
  admin only. The tile of `/settings` shows the photo of the sources until
  it has one of its own. Comments and ratings on a concept id stay on
  their page through the address last seen while `scp` is off.

- **GA. Hazards** (decision 73, step 3): a hazard is a concept of the type
  `OKF-Hazard` with the block `x-okf-hazard` and the keys `level`, `sign`,
  `symbol` and `standard`. The findings are `hazard-level` and
  `hazard-image` (warnings), `hazard-block` (info) and `scp-hazard-target`
  (info). A concept and a hazard belong together through `has-hazard` of
  the profile from either end, also across bundles by a URN, or through a
  link in the body of a concept that is no hazard and no map. An
  `index.md` joins nothing, and nothing is inherited over `contains`. A
  concept shows each of its hazards in full above its body, the gravest
  first. The page of a hazard shows its body as the box, without a title
  in the box and without its description as a lead, and names the
  concepts it applies to. The four colours of the levels are fixed and
  belong to no style variant. A block `warning` in a body shows as a box,
  with its level as the signal word when the level is not one of the
  four. MCP gives `hazards` in `read_page` and the tool `bundle_hazards`.
  The index has schema 5. In the examples with the profile the 15 hazards
  of each manual stand under `safety/hazards/`, the pages that held them
  name them with `has-hazard` by URN and got revision 2. The three blocks
  of the level `environment` stay in their pages. One step of a list that
  was a block became a sentence with a link to the hazard. In
  `fina-scp-combined` the hazards stand once per language, in the folders
  of the Fina S1. `fina-s1` and `fina-s2` are unchanged. Left open: a
  mark for pages with hazards in the navigation, the search and the
  graph.

- **GB. The profile as a package** (decision 73, step 4): the reader of
  the profile is `@okfmono/okf-scp`, between `@okfmono/okf` and
  `@okfmono/okf-index`. `readBundle()` takes readers of extensions in
  `ReadOptions.readers` and keeps what each gave in `ReadBundle.parts`.
  `ReadBundle.profile` is gone, `profileOf()` reads it. Without a reader
  the core reads no profile, so a caller of `readBundle()` hands
  `scpReader` over, as `buildIndex()` does. The codes `scp-...` stay in
  `FINDING_CODES` and the extension `scp` in the register of the core,
  since the labels and the switches read both. The tables and the
  questions of the profile stay in `@okfmono/okf-index` (`profile`,
  `profile-check`), since the page rows carry its fields. Maps and
  hazards stay modules of the core. No behaviour changes.

- **GC. The second part and the documentation** (decision 74): the
  article `extensions.md` is titled "Four switches and a plain core",
  with a generated photo and 17 screenshots `ext-*.png`, taken from the
  viewer on `main` with the library of the examples by a script outside
  the repository, and the detail page "Extensions and hazards". The
  first and third articles point to the parts of the series. The
  manual and the quickstart are left to pull request 5, which documents
  the rebuild there. The screenshots are not part of
  `manual-screenshots.mjs`.

- **GD. Embeds** (decision 75): `@okfmono/okf/embeds` reads them, and the
  extension `embeds` stands in the register between `hazards` and `scp`.
  The title is compared without regard to case, and a reference-style
  link whose definition has it counts. The paragraph may stand in a list
  item. Only a concept of the same bundle is embedded. With a fragment
  the section under the heading of that ID is taken, the heading
  included, else the body without the heading that became the title.
  Findings, all warnings: `embed-inline`, `embed-target`,
  `embed-section`, `embed-cycle`, `embed-depth` and, from
  `@okfmono/okf-scp` while both extensions are on, `scp-embed-language`.
  A broken target stays `link-broken` alone. A circle is reported once,
  at its first page, and a chain that is too deep at the page where it
  begins. An embed is an edge of the kind `link` as before and one of
  the kind `embed` besides, so the index keeps schema 5 and a hazard
  that is embedded belongs to its page as a linked one does. "Linked
  from" lists a page that embeds under "Embed it" and not again among
  the links. The viewer resolves when it renders a page and stores no
  resolved text. The frame names the target with its badges, its
  revision and the open comments the reader may see. A target of the
  type `OKF-Hazard` stands as its box in place of the frame while
  Hazards is on, and the page then leaves that hazard out of the boxes
  above its body. The headings of a text stand one level below the
  heading of the top level under which its embed stands. Footnotes of a
  text set in are not joined to sources. The switch "Embeds" shows only
  on a page with at least one embed, the choice lies in the cookie
  `okf-embeds` for a year and holds for every page. MCP gives `embeds`
  in `read_page` and, with `resolved: true`, `resolved`, the body with
  the texts set in between the comments `<!-- embed: <file> -->` and
  `<!-- /embed: <file> -->`. `text` stays the file. In the examples with
  the profile each of the twelve pages per manual embeds its hazards
  where the blocks stood and carries revision 3. The German copies got
  the embeds at the same paragraphs. In `fina-scp-combined` a page of
  the Fina S2 keeps the text of its former bundle, so an embed of a
  hazard that stands only with the Fina S1 is a broken link there, 34
  broken links in place of 12. The articles of `introducing-henniokf`
  still speak of four switches. The picture `extensions.png` of the
  manual shows four, and the page says so.

- **GE. The forms of a safety message** (decision 76): a style variant
  chooses the form with `hazardForm`, `subtle`, `iso` or `ansi`, which
  stands as `data-hazard-form` on `html`. `subtle` is the default of
  every shipped variant and sets no attribute. The safety colours are
  the tokens `--okf-safety-*` in the style sheet of `@okfmono/okf-react`,
  sRGB approximations of RAL 3001, RAL 2010, RAL 1003 and RAL 5005, and
  no variant changes them. The same values serve `ansi`. In `iso` a
  notice stays subtle, and a hazard without a level stays subtle in
  every form. In `ansi` a box in a step of a numbered list shows no
  panel. The signal word comes from the labels as before. Folding a
  safety message and hiding the sign of a notice are not built.

- **GF. The safety messages as in the earlier viewer** (decision 77):
  the box holds the signal word panel, then the symbol of the hazard,
  then the message, and the general safety alert sign stands only where
  no symbol is given. `iso` sets the symbol beside the message. A style
  variant also sets `hazardsCollapsible`, `no`, `open` or `closed`, as
  `data-hazards-collapsible` on `html`, and `noticeSign`, `show` or
  `hide`, as `data-notice-sign`. Elegant presets `closed`.
  `collapsible-hazards` of `@okfmono/okf-react` makes the panel a switch,
  and without JavaScript every box stays open. A block `warning` with
  the level `environment` is drawn subtle with a green edge in every
  form. `environment` is no level of a hazard page. The editor of a
  variant has a tab "Safety messages" and its preview shows three
  safety messages. The signal word still comes from the labels, in the
  language of the reader, and not from the bundle.

- **GG. Trusted origins and request limits** (decision 78): Better Auth
  gets `trustedOrigins` as a list, the origin of `OKF_URL` and those of
  `OKF_TRUSTED_ORIGINS` (separated by commas), and no longer the origins
  of `Host` and `X-Forwarded-Host`. `POST /sync` checks `Origin` against
  the same list. An instance that was reached under a second address
  needs that address in `OKF_TRUSTED_ORIGINS`. While the main address
  names the own computer (`localhost`, `127.0.0.1`, `[::1]`, also the
  fallback without `OKF_URL`), every port of these hosts with its
  protocol is trusted, so a clone tried out locally needs no setting
  and no flag (the user asked about this case). The limits live in
  `@okfmono/okf-accounts/limits`, a sliding window of one minute in the
  memory of the process, which fits the one container of the image and
  forgets the counts at a restart. The defaults are those of the audit:
  5 sign-in attempts per user name (a hook before `/sign-in/username`,
  besides the limit per address of the library), 120 MCP requests per
  agent account (per account, not per key), 20 comments written or
  changed per account (REST, not reading), 5 readings at `/sync` per
  instance, 10 uploads per account (the cover image of a folder, the
  only upload). An agent account runs at most 4 MCP requests at the same
  time. Each limit has its variable (`OKF_ACCOUNT_SIGN_IN_LIMIT`,
  `OKF_MCP_LIMIT`, `OKF_COMMENT_LIMIT`, `OKF_SYNC_LIMIT`,
  `OKF_UPLOAD_LIMIT`), and a value below 1 keeps the default. The comment
  routes answer with the reason `tooMany`, which both label sets name.
  The upload refusal uses the existing message of the folders with an
  English detail. The rest of the audit (private access, admin
  authentication, CSP, scopes of keys, a log of security events) is not
  built.

- **GH. Signing up and e-mail** (decision 80): `OKF_SIGN_UP` has three
  values, `off` (the default), `approval` and `open`, and stays `off`
  without a mail server, with a warning at the start. An account waiting
  for approval is banned with the reason `okf:awaiting-approval`, so the
  session check of the admin plugin keeps it out without a new column,
  and approving lifts that ban only. Signing in by user name stays the
  only way, the address serves confirmation and a forgotten password.
  The admin may give an address when creating an account, which counts
  as confirmed. An account with a placeholder address sets one under
  "Account" by confirming it. The mail server is configured by host,
  port, user and password (`OKF_SMTP_*`), not by one URL, so that a
  password needs no escaping. 465 is SSL, every other port must use
  STARTTLS except on the own computer. Messages go out in the background
  in the language of the request (the cookie of the viewer, then the
  browser), with Nodemailer 10 in `@okfmono/okf-next`. The captcha is
  optional, Cloudflare Turnstile or hCaptcha through the captcha plugin
  of Better Auth, on signing up and asking for a new password only.
  Signing up, asking for a new password, sending a confirmation and
  changing the address are limited to 5 per minute and address.
  `OKF_MAIL_NOTIFY` names one address for the admins, since the accounts
  of admins usually have no address.

- **GI. The MCP tools after decision 81**: the description of `search`
  names at most 30 bundles, 30 types and 40 tags, the most frequent first
  with their counts, and points to `list_bundles` or `bundle_overview`
  for the rest. It is written for each request from the bundles the
  caller may see. `tags` matches every tag given, in the normal form of
  the tag cloud. With words, `current` puts a replacement in place of a
  deprecated hit as before; without words it only leaves deprecated pages
  out, and the excerpt of a hit is its description. `section` takes the
  id or the words of a heading and returns that section with its heading
  and without front matter; an unknown section is an error that names the
  ids. Siblings are the other pages under the same node of the outline,
  at most 50. `recent_changes` sorts by the last change of the index
  (`generated.at`, or `timestamp`) and does not read `log.md`. The
  number of maps and hazards in `bundle_overview` is null while their
  extension is off.

- **GJ. The reason of a passkey that was not added** (2026-12-12, after
  a report of the user from an iPad): Better Auth keeps `freshAge` at
  its default of one day, so adding a passkey needs a sign-in of the
  last day. The account page names that and offers "Sign in again",
  which signs out and returns to `/account` after signing in. Every
  other failure shows the reason of the device or the server, such as
  `NotAllowedError` from Safari, in place of "That did not work."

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

- **GL. Source names and the reading bar** (2026-12-13, unconfirmed).
  The viewer accepts an optional `x-okf-viewer-short-title` in the front
  matter of the root index. It takes one line of up to 80 characters.
  Search shows it beside the full source name. The mobile bar uses it
  when available and otherwise wraps the original title. Folder entries
  in the library file accept a one-line `description` of up to 240
  characters. The language filter uses the effective language recorded
  for each page. Pages with no such value stay available under
  `language=unknown`. The interface language never filters documents.

- **GM. Reader drafts and layout publication** (2026-12-13, unconfirmed).
  Drafts belong to the mounted account and page. A string identifies a
  paragraph or the whole page and a numeric comment ID identifies a reply.
  Drafts do not enter persistent browser storage. A layout card previews
  the choice in the admin tab. Only an explicit apply action publishes it.
  The editor labels its existing save-and-apply behavior accordingly.

- **GN. Private reading tools** (2026-12-13, unconfirmed).
  The viewer stores bookmarks separately from ratings in the accounts
  database. History requires an explicit choice on Favorites. The newest
  50 distinct pages stay until cleared or displaced. Pausing keeps them.
  The viewer records a visible page after hydration and checks the account
  and consent again when writing. Reading mode applies to the current page
  and leaves the saved panel preferences intact.

- **GO. Tide and section links** (2026-12-13, unconfirmed).
  Tide is an optional fourth layout. The library overview uses the
  existing index and the signed-in reader's own lists. A single bundle
  also gets the overview in Tide. OKF stays the default.
  With history enabled, a pause in scrolling saves a heading ID on the
  current visit. A delayed update cannot recreate a deleted visit.

- **GP. Comments for every account and the own layout** (decision 82,
  2026-12-13, unconfirmed). Two new permissions, `readComments` and
  `chooseStyle`, belong to every signed-in role (`chooseStyle` not to
  agents). The admin may allow both to guests on `/settings/access`, kept
  as the list `guests` of `access.json` in the data directory, read at
  every check. Writing stays as it was: a user replies only to the own
  comments, a reply to another's is refused with 403 (before, the comment
  did not exist for him, 404). The admin and agents reply to every one. A
  guest who reads gets the comment mode and the list, without a field to
  write. The own layout is a cookie `okf-style` of the browser for a year,
  for accounts and guests alike, not a column of the account. It applies
  only while the visitor has `chooseStyle` and the variant exists. The
  page is `/layout`, linked as "Layout" in the group "Explore", so that the
  bar of the header keeps its width at 768 pixels. Choosing the variant
  for everyone counts as no own choice. The page of the guests uses the
  permission `users` and the photo of the accounts.

- **GQ. One featured bundle** (2026-12-13, unconfirmed).
  An admin chooses one bundle for all layouts in Settings. A link from
  a reading page preselects the bundle. Applying the choice shows the
  home page. The viewer stores a hash of the source-qualified directory
  in featured.json. If the bundle disappears or is empty the standard
  home page returns. A knowledge graph illustration stands in for a
  missing cover. The bookmark saves the bundle's opening page.

- **GR. Featuring from the reading page is a toggle** (2026-12-14,
  unconfirmed). The link to Settings became an `okf-button` with
  `aria-pressed` next to the bookmark, labelled "Feature on home page" or
  "Remove from home page". It saves at once without leaving the page.
  Taking off a bundle that is no longer featured leaves the current one
  alone. Settings keeps the selection list for choosing and clearing.

- **GS. The places of the panel "Concept"** (decision 83, 2026-12-14,
  unconfirmed). The places are the title (the concept as a whole), the
  translations, the copies, each relation and the technical details
  (id, revision, language). The title was a place too at first and is
  none since determination GT. They are of the new kind `concept`. Their
  element ID comes from what they name, `okf-concept-<name>-<hash>`
  through `conceptPlaceId()`, so that a relation keeps its comments when
  another relation is added. The excerpt is written without labels of
  the interface (`variant-of: Thermoblock`), so that it finds its place
  again in any language. Bubbles stand in a layer of the panel. The bar
  of the mode names the panel only on a page that has one. The comments
  are stored like the others, on the page in its bundle.

- **GT. A comment on the whole concept** (2026-12-14, unconfirmed). The
  user asked for comments on the whole concept, such as "rewrite it
  completely, the customer does not understand it", and agreed to a
  number on the button "Page details". The whole concept is the page as
  a whole (empty element), as the comments of the bar "Comments on this
  page" were already. The head of a reading page gets the button
  "Comment on the whole concept" ("Comment on the whole page" for a page
  that is no concept) with the number of the open ones, beside "Page
  details", only for whoever reads comments, and it opens the dialog
  without the comment mode. The title of the panel "Concept" is no place
  any more, so that there is one place for the whole concept. "Page
  details" shows the number of the open comments on the fields of the
  panel with a speech bubble.

- **GU. The search answers whole questions over MCP** (2026-12-14,
  confirmed by the user on 2026-12-15). The user said yes to the first step of the slim proposal
  for retrieval: a lexical search that answers questions, before any
  embedding model. `search()` joins every word with AND, which suits a
  reader and fails an agent that sends a sentence. With the option
  `anyWord` the pages that hold any of the words follow the pages that
  hold every word, when those are fewer than asked for. The stop words of
  English and German are left out of that second query, in one list in
  `search.ts`. Only the MCP tool `search` sets the option, and its result
  names the mode `all-words` or `any-word`. The search of a reader keeps
  AND. Words quoted together are a phrase in every search, as the manual
  and the description of the tool already said and the code did not do.
  On the questions of the retrieval proposal, each within its one bundle,
  the top five hold the page for 16 of 19 development questions in place
  of 3 and for 7 of 10 held-out questions in place of 1. The six misses
  are one literal concept id and five questions in another language than
  the bundle.

- **GV. One mode for every page of a result** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). Whether the pages with some of the words follow is
  decided by the limit alone and not by the offset, so that the second
  page of a search does not count other hits than the first. The search
  page says in a line above the hits when such pages follow. The
  suggestions while typing keep to every word, since they complete a
  title.

- **GW. Embeddings in the server process, without a worker**
  (decision 84, 2026-12-14, confirmed by the user on 2026-12-15). The
  proposal named a worker
  thread. ONNX Runtime for Node computes outside the thread of
  JavaScript, so the encoder runs in the server process, one batch at a
  time with two threads. A reading page was served while 867 passages
  were encoded. The encoder stays behind the interface `Encoder`, so a
  child process can take its place if a server shows that it is needed.

- **GX. Transformers.js 3.8.1, pinned** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The version the comparison of the retrieval proposal ran
  with, with `onnxruntime-node` 1.21. The profile of multilingual E5 Small
  takes revision, sizes and digests from the files of that comparison,
  the export `Xenova/multilingual-e5-small`. Its repository carries no
  licence file of its own. The model it was exported from is under the
  MIT licence. The viewer ships no weights and fetches them from the hub.

- **GY. No cutoff for the semantic ranking** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The scores of E5 Small lie too close together: questions
  without an answer scored 0.79 to 0.82, questions with one from 0.76. So
  the ranking always returns its closest pages, the description of the
  tool says that an excerpt is text of a source, and the agent judges.

- **GZ. The package imports no other package** (decision 84, 2026-12-14,
  confirmed by the user on 2026-12-15). The proposal let `@okfmono/okf-embeddings` read the index.
  It takes the pages from the application instead, which reads them with
  `searchDocuments()` and names the index with `indexStamp()`. The MCP
  server takes the ranking as the option `semantic` and knows no model.
  A change of the model is a change of `OKF_EMBEDDING_MODEL` and a
  restart: the search is lexical until the vectors of the new fingerprint
  are complete, then the old ones are deleted. Phase 2 of the proposal,
  more profiles, a profile file and an embedding service, is not built.

The next determination gets the letters HA.

- **HA. The one row of actions of a reading page** (decision 85,
  2026-12-14, confirmed by the user on 2026-12-15). The plan asked for one row and for icons at
  narrow widths. The row did not fit the 46rem of the page with every
  word, least of all in German, so three things were settled while
  building. Bookmark, feature and reading mode show an icon at every
  width and carry their words as accessible name and as title. The
  button for the comment on the whole page shows the word "Comment"
  ("Kommentieren") and keeps "Comment on the whole concept" or "Comment
  on the whole page" as its name, and below 640 pixels it shows the icon
  and the number alone. Reading mode is offered from 1024 pixels on
  only, and the reading bar stays in the mode, because below that width
  the mode took away the only ways to the contents and to the details.
  The breadcrumb of a desktop keeps the bundle, against the plan: with
  the contents folded nothing else names it. The order of the row is
  trust, bookmark, comment, details, feature, reading mode, embeds, so
  that the wide switch of the embeds wraps alone. The row of chips is
  named "Type and keywords". The image of the measured page starts at
  y=376, 396 and 481 at 1440, 890 and 390 pixels for an admin, from 469,
  530 and 644.

- **HB. Without reading mode, with bars that leave** (decision 85,
  2026-12-14, confirmed by the user on 2026-12-15). Reading mode of determination GN is removed
  with its button, its state, Escape and its labels. Below 1024 pixels
  the header and the reading bar leave upwards once the reader is 200
  pixels down the page and scrolls down by 8 pixels or more, and return
  on the first such movement up. They stay while the keyboard focus is
  in one of them, while a menu or the search of the header is open and
  while the drawer of the contents is open. The motion takes 200
  milliseconds and none with reduced motion. `ReadingLayout` sets
  `data-okf-bars-away` on the root element, and the application moves
  its header by it, since the header belongs to the application. Found
  on the way and repaired: a section link landed 16 pixels below the top
  of the window, under the header and the bar, at every width. The
  layout now sets the token `--spacing-okf-anchor` to their height and
  goes to the section of the address again after the first render. The
  line "No findings." above the contents is gone, and the shortcuts of
  the bundle are set a little smaller, so that five labels do not touch.
  The shortcuts stay where decision 54 put them.

- **HC. A hit leads with its title** (plan U3, 2026-12-15, confirmed by
  the user on 2026-12-15).
  A hit of the search page shows its title first, then one line with the
  content language, the bundle and the markers, then the excerpt of at
  most three lines. The place in the outline, the type and the path of
  the page stand behind the summary "Place and type". The plan asked for
  that. It stands open where two hits of the list share title, bundle
  and language, since only the path tells such hits apart, as in a
  bundle that holds two manuals. The button "Filter" and the chips of
  the filters set share one line above the count. The button keeps its
  number. The introduction of the page stands only without a query.
  After no hit under a filter the count adds that the filters set narrow
  the search. Ranking, paging, the suggestions, the parameters and the
  line of determination GV are unchanged. At 820 by 1180 pixels four
  whole hits for "espresso" fit, from three, and the first starts at
  y=344, from 388. On a phone two fit, from one.

- **HD. Plugin distribution from a shared URL** (proposed). Keep
  authoring in the separate Editor application as requested. The
  Viewer would serve a landing page, an install descriptor and
  approved versioned archives. The single-plugin Codex marketplace,
  release store and publication workflow await review. See
  [the specification](../plugin-distribution.md).
  Revised on 2026-12-15 after a check against the code and the
  documentation of both clients. Restricted releases are out of scope
  until the Viewer can restrict a bundle, since every page is open
  today. The version of a release stands in the manifest of the archive
  only. The name of the marketplace is frozen, since it changes today
  with the title of the library. Decision 86 settles the five choices.

- **HE. Local plugin preview** (confirmed by the user on 2026-12-15,
  with the wish that the block also runs on macOS, where it now falls
  back to `shasum -a 256`). Permit HTTP only for
  loopback origins. Production requires an explicit origin even for
  a local preview. The Bash instructions use curl to save the ETag and
  check the digest before unpacking into a fresh directory.

- **HF. Prepare releases separately** (confirmed by the user on
  2026-12-15). Review in memory
  using the whole library and an optional map of assigned versions.
  Keep public downloads on the live exporter until the release store
  and migration can preserve existing installations.

- **HG. Store plugin archives in SQLite** (confirmed by the user on
  2026-12-15, with the lock after the store exists). Commit both
  archives, the catalog, selection and audit record in one transaction.
  Limit each archive to 16 MiB and the catalog to 64 MiB. Enable the
  trial explicitly with `OKF_PLUGIN_RELEASES=1` on a separate HTTPS origin.
  Keep retired ids reserved. Run browser settings tests after style tests
  because both change the layout seen by other sessions.

- **HH. Preserve plugin file addresses through a rewrite** (confirmed by
  the user on 2026-12-15).
  Use `/api/plugin-files/<file>` internally and advertise only public paths.
  Use an uncached 307 for the latest plugin ZIP. Both installation documents
  are uncached and downloads still revalidate against the active selection.

- **HI. Share the current approval and install a pinned copy** (confirmed
  by the user on 2026-12-15, with the wish that one version can be
  blocked, see HM).
  Use the single-plugin marketplace ZIP for both tested CLI paths. Keep
  public HTTPS registration for Claude Code marked as unverified. Limit
  the preview text to 8192 UTF-16 code units per file and 65536 per page.
  List every file even if its preview would exceed the limit.

- **HJ. Rehearse initial publication in memory** (confirmed by the user
  on 2026-12-15). Show a
  read-only report in live mode, then require a managed instance, a fresh
  report, an admin session and confirmation of backup for the batch.
  Block incomplete sources and exclude mismatched legacy addresses.
  Store a text digest for preview verification. For older releases keep
  up to 256 verified digest pairs in process memory.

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

- **HL. Declare live access per skill** (confirmed by the user on
  2026-12-15). Accept only
  `optional` or `required` in `x-okf-mcp`. Keep the offline default and
  extend version 1 descriptors only for declared skills. Use the same
  HTTPS origin and the existing agent identity for each query. Do not
  register a connection or grant access during installation.

- **HM. Blocking one version of a plugin** (confirmed by the user on
  2026-12-15). The
  user chose with HI that a bad version can be blocked without giving up
  the id of the plugin. How: an admin blocks an older version at
  `/settings/plugins`. The selected version cannot be blocked, another
  one is activated first. The bytes of the blocked version are deleted
  and cannot be restored, its identity and digest stay like after
  pruning, and its number stays taken, so the next approval counts on
  from the newest number. The pinned addresses of the version answer 404.
  The event `block` names the version that left.

- **HN. Releases without the old export** (decision 87, confirmed by the
  user on 2026-12-15). What followed from removing the export without approval.
  The origin of a release may be HTTP on the loopback host, so that the
  approval works on one's own computer and in the tests, and a
  development server without `OKF_URL` uses its own address
  (`releaseBase()`). Before the first approval `/plugins` says that no
  plugin is released yet and the file addresses answer 404. The reading
  page shows the tool "Plugins" and the line on a skill only for approved
  plugins. Downloads are suspended by switching the extension off, since
  the switch is gone. `pluginsRoute()` of `@okfmono/okf-next` is removed.
  `pluginsOf()`, `pluginArchive()` and `marketplaceArchive()` of
  `@okfmono/okf-plugins` are removed too, at the user's word on
  2026-12-15, and with them `pluginsOfBundle()` and `marketplaceFiles()`,
  which only they and the tests used. `claudeMarketplace()` takes the
  digest of a plugin from its caller. A candidate still
  carries the version counted from the revisions (`versionOf()`), which
  the review replaces by the assigned one: whether it goes is open.

- **HO. Three levels of visibility per bundle** (decision 88, confirmed
  by the user on 2026-12-15). Each bundle has one level: "Everyone" (guests too, the
  default for every bundle, also a new one), "Signed-in accounts" (users,
  agents and admins) or "Admins only". An admin sees every bundle, whatever
  its level. Users and agents always see the same. A level that shows a
  bundle to guests but not to users does not exist, since every signed-in
  account may read what a guest reads. The levels stand in
  `visibility.json` of the data directory, keyed by the hash of the
  source-qualified directory as `featured.json` keys it, so that a level
  survives a new slug and no path stands in a form; the admin sets them on
  their own page, `/settings/visibility`, beside "Guests", with one select
  per bundle and one button to save. A hidden bundle is missing for that
  reader everywhere, as if it were not in the library: start page,
  folders, search, suggestions, tags, types, graph, concept pages, findings,
  media, MCP and plugins; its addresses answer 404, not a request to sign
  in, so that its existence is not told. The filter sits in the index
  itself: every connection gets temporary views by the names of the tables
  with a column `bundle`, so that no query of a package can forget it. What
  reads the index without a known reader sees what a guest sees. Comments,
  ratings and saved pages on a hidden bundle stay stored and unseen, and
  come back when the bundle is visible again. A page of a visible bundle
  that embeds a page of a hidden one shows the embed as unresolved.
  Folders are not levelled themselves: a folder shows the bundles the
  reader sees. An approved plugin follows the bundle it was made from: it is
  missing for a reader who may not see that bundle, and the archive of the
  whole marketplace is offered only to a reader who sees every plugin.

- **HP. The start page of a bundle** (decision 89, 2026-12-16). The start
  page, `src/components/bundle-home.tsx`, has these parts in this order:
  the head with title, description, number of pages, OKF version, folders
  as chips and the cover; a card "Contents" with the button to the root
  page and up to eight top sections of the outline, and a card for each
  map that opens the first page of the map with `?map=`; "Continue reading"
  from the reading history; "Explore" with the tools of the former bar
  (graph, tags, types, findings, hazards and plugins where they exist) and
  a search field for this bundle; "Quality" with the counts of the
  findings; "Plugins" with the approved plugins; "Mine" with the own
  bookmarks in the bundle; the three latest open comments with a link to
  `/comments?bundle=<slug>`; and for the admin "Manage". "Manage" holds
  the featured toggle and a select for the visibility, saved with the
  action of `/settings/visibility`, which returns to the start page when
  the form names the bundle in the field `from`. Folders, sources, the
  status and the approval of plugins stay on their pages and are linked,
  since they concern more than one bundle. The bar beside the contents
  keeps the title of the bundle with a house as a link to the start page,
  the choice of maps and the folders. The reading bar below 1024 pixels
  carries the same house before the name of the bundle, so no separate
  button is needed. A bundle without a root `index.md` shows its first
  page at `/bundles/<slug>/read`.

- **HQ. Three Fina layouts** (2026-12-16, unconfirmed). The user requested
  three additional layouts to suit the espresso machine manuals. Use
  existing Fina S1 photos and a different catalog for each. Show the
  overview even with one bundle for these layouts. Keep OKF as default.

- **HR. Library illustrations** (2026-12-16, unconfirmed). Replace HQ.
  Prism replaces Crema. Use abstract graphics for Prism, Carbon and Salvia
  and reserve subject imagery for the actual covers and featured bundle.

- **HS. The design of the start page of a bundle** (2026-12-16). The user
  found the first start page functional but plain and asked for a much
  more appealing design. The page now opens with one card that sets the
  cover, or the photo of a bundle, beside the title in the display font,
  the description, the facts in the mono font, the conformance, the
  primary button "Start reading", "Continue", the search and the folders.
  The tools follow as a row of cards with an icon in the accent, the
  word, and what they hold (number of tags, types, findings, hazards,
  plugins). "Ways in" sets the chapters of the contents as a numbered
  list and each map as a card that links as a whole. The column on the
  right holds only what a reader has there (plugins,
  comments, "Manage" in a dashed box), and is left out when empty. The
  quality moved from a card of its own into the head. Each tool card
  shows its short word and is read by its full name.

- **HT. Stored bookmarks stay** (decision 92, 2026-12-16, unconfirmed).
  The rows of the kind `saved` in the table `reading_entry` of the
  accounts database are no longer written or read, and nothing deletes
  them. The table keeps its check on the kind, so that an existing
  database needs no migration. A later cleanup can delete them.

- **HU. The start page of a bundle follows the layout** (2026-12-16,
  unconfirmed). The user saw no change on the start page after choosing
  another layout. The start page of the library changed, the start page
  of a bundle only took up the colours. In Prism, Carbon and Salvia the
  start page of a bundle now takes up the head, the cards and the shapes
  of the start page of the library: Prism a violet gradient, white cards
  and the icons of the tools on glass tiles in the gradient of its
  artwork, Carbon the dark panel with the photo fading into it and the
  tools as a numbered dark strip with icons glowing in cyan on a dotted
  grid, Salvia the green leaves, round buttons and fields and the icons
  on patterned covers like its folder cards. The user found the first
  icons did not fit the layouts. The user also saw no layout at all
  after choosing Salvia for everyone: his own choice in the cookie
  `okf-style` won in his browser. `PUT /api/style` now removes the own
  choice of the admin who chooses for everyone. OKF, Standard and Elegant keep
  the plain page. The photo of the bundle stays in every layout.

- **HV. The parts of the slimmer start page of a bundle** (2026-12-16,
  unconfirmed). Following decision 93, the start page of a bundle holds
  the path ("Library › folder › bundle", with "Also in" for further
  folders), for the admin only the button that features the bundle, a
  head with title, description, "Start reading" and the search field of
  the library start page, and below it the summary line of the library
  start page with the numbers of pages, concepts and maps, the
  conformance and the links to graph, tags, types, findings, hazards and
  plugins. These links replace the row of tool cards. The contents and
  the maps follow, then the comments and the plugins in a row, without a
  column beside them. A reading page leads its breadcrumb with the
  library and the first folder way of the bundle. The banner of the
  bundle in focus is a compact dark strip without a picture. The
  visibility action no longer returns to a start page.

- **HW. Icons in the look of each layout** (2026-12-16, unconfirmed). The
  user found the icons of the library still the old, generic ones. The
  symbols of folder and bundle on the cards become two toned (a back and
  a front part), and the summary lines of the library and of a bundle
  show the icon of each view in place of an arrow. `src/app/icons.css`
  sets for each layout, by `data-style`, the tile of both: OKF a soft
  blue tile with a fine edge, Standard round and light, Elegant a black
  square with a light outline, Prism a glass tile in violet and blue
  that changes its hue from card to card, Carbon a dark tile with a cyan
  glow on a dotted grid, Salvia a round mint tile and its patterned
  covers.

- **HX. What the new look consists of** (2026-12-17, unconfirmed).
  Following decision 96. (1) Of the layouts only OKF stays shipped.
  Custom variants, the editor, `/layout` and `/settings/styles` stay,
  because an admin may have made a variant of their own. A custom
  variant stored on a removed base is read with the base `okf`. (2) The
  start page and a folder page share one tile, and the compact cards
  are gone. (3) A bundle without a cover shows a drawn cover in one of
  four tones of the viewer colours with the initials of its title. A
  folder without an image showed the covers of up to four bundles in
  it. The user rejected that the same day (decision 97): a folder shows
  its image or the photo of a folder. (4) The library has a dark head in ink and accent with the
  search. (5) The start page of a bundle shows the cover beside the head
  on a tinted band, the contents as up to ten numbered chapters with
  their descriptions, the maps as cards, and a narrow column with the
  numbers, the conformance, the search in the bundle and the views.
  (6) The bundle in focus shows its cover again, since decision 97 as a
  compact card in the head. (7) The
  welcome page counts two languages of the interface in place of three
  style variants.

- **HY. Overrides for `tar` and `sharp`** (2026-12-17, unconfirmed). The
  Dependabot alerts on `tar` below 8.0.2 and `sharp` below 0.35.5 come
  only through Transformers.js 3.8.1, which the user pinned (GX). Its
  update to 4.x would close them as well, but changes the encoder of the
  semantic search. So the root `overrides` set `tar` 8.1.9 and `sharp`
  0.35.6, and the pin stays. Both overrides go once Transformers.js is
  updated.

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
- **IC. Releasing the bundles of an earlier installation** (2026-12-19,
  unconfirmed). Decision 104. `visibility.json` gets `version: 2` and
  names every level, `everyone` too; a bundle it does not name is
  `admin`, and so is every bundle when the file is broken. A file of
  version 1 (without `version`) keeps `everyone` as its default until the
  library has read its bundles; then `settleVisibility()` writes version
  2 with each bundle it does not name at `everyone`. Without a file, a
  library found from an earlier start (`seededAtStart()` false) is
  settled the same way, a library seeded at this start gets an empty
  file of version 2. Without a data directory every bundle is seen, as
  the tests of other packages expect. The tables `reading_entry` and
  `reading_opt_in` are dropped once per start, and with the history go
  "Continue reading" in the banner of the bundle in focus and "Continue"
  on the start page of a bundle. The browser tests release every bundle
  in their setup.


- **ID. Playground as a shipped style variant** (2026-12-19,
  unconfirmed). Decision 105 is built on the style variants that exist,
  not as a switch of its own: `playful`, named Playground, is a second
  entry of `STYLES`, so the admin chooses it for everyone, a user for
  themselves and the installation with `OKF_STYLE`, and the preview on
  `/settings/styles` shows it at once. Its layout is CSS only, in
  `apps/bundle-viewer/src/app/playful.css` under `[data-style="playful"]`.
  Its illustrations (hero, folder, bundle, empty, not found, no hits,
  sign in, and a bundle without pages) were generated with Magnific in one
  style, 3D clay in the blue of the viewer with coral, yellow, mint and
  lilac, and stand in every page hidden, shown only by the variant. Folder
  tiles keep the image
  set for the folder or `/illustrations/folder.webp` (decision 97).

- **IE. The actor and time of the review of the espresso bundles**
  (2026-12-20, unconfirmed). Decision 106 names the user as
  `human:armin-pfarr`, the name `examples/THIRD-PARTY.md` already gives as
  the author of `fina-s1`, and the time as 2026-12-15T12:00:00Z, noon UTC,
  after every `generated.at` of these bundles (the latest is
  2026-12-11T10:00:00Z). The event is one line after `generated`, the same
  in every copy, so the tests that compare the copies stay as they are.
  Each `log.md` has an entry. A page changed later drops back to
  unverified until someone reviews it again.
- **IF. The UI components as a bundle of their own** (2026-12-20,
  unconfirmed). The user asked for a documentation of the UI components.
  It is a fifth bundle in `manuals/`, `okf-ui-components` ("UI components
  of the OKF Viewer"), written for developers, beside the two
  specifications and outside the two bundles for the people who use the
  viewer (decision 100). It has three guides (overview, style sheet and
  tokens, style variants) and one reference page per group of
  components, with what each shows, its props and the data it takes. It
  names decision 6 and determination O as the reason the viewer has no
  outside component library. It stands in the folder Documentation of
  both library files and in `tests/manuals.test.ts`. Its cover photo, a
  steel tray of interface blocks on walnut, was generated with Magnific.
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
- **IH. Badges and buttons in the layout editor** (2026-12-20,
  unconfirmed). The user asked to configure more of the layout, such as
  the form and colour of the badges. Claude added a tab "Badges and
  buttons" to the editor: the form of badges (pill, rounded at 0.375rem,
  square), which also acts on the tags of a page and on chips, the fill of
  a badge of trust or status (soft, solid, outline), capitals, the colours
  of human-reviewed, machine-confirmed, unverified and lifecycle with
  their contrast, and the form of buttons (corner radius, pill, square).
  Playground presets pill buttons, as `playful.css` already drew them.
  The tab Colours got the colour of lines and frames. Machine-confirmed
  follows the accent until it has its own value. Everything is tokens and
  attributes on `html` (decision 107), no new class.
- **II. The default level and `OKF_VISIBILITY_STRICT`** (2026-12-21,
  unconfirmed). Decision 108. The setting first kept the name the user
  gave, `VISIBILITY_STRICT`. Asked whether it should carry the prefix of
  the other settings, the user answered "ja" (2026-12-21), so it is
  `OKF_VISIBILITY_STRICT`. Only the value `true` (any case) makes the
  viewer strict. `configureVisibility` takes
  `{ strict }`, `defaultLevel()` gives `everyone` or `admin`. A level the
  admin saved stays when the setting changes; only bundles never saved
  follow it. A `visibility.json` that cannot be read still hides every
  bundle from all but the admins, strict or not, so that a broken file
  never opens what an admin hid. The settling of a file of version 1 is
  kept as it was.
- **IJ. MCP without a key** (2026-12-21, unconfirmed). Decision 109. Only
  a request with no `Authorization` header counts as a guest; a header
  with a wrong key still answers 401, so that a typing error never falls
  back to the guest silently. A browser session without a key also reads
  as a guest, never with the rights of its account. Requests without a
  key are limited per address (`mcpGuest`, `OKF_MCP_GUEST_LIMIT`, 30 per
  minute by default) and run at most as many at the same time per address
  as an agent may. The address is the last entry of `X-Forwarded-For`,
  which the proxy in front adds, then `X-Real-IP`, else one shared count.
  Whether guests may read comments through MCP (`access.json`) stays open:
  for now they get no comment tools.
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
- **IL. How a release is made** (2026-12-22, unconfirmed). Decision 111. A
  release starts by hand with a version, and the tag is made only after
  every test is green; a pushed tag works too. "Installed with Node.js"
  is `npm ci` and `npm run viewer` from the source code, not an installer
  or a package in a registry. `latest` keeps following `main`, because a
  VPS may pull it; releases get `<version>` and `<major>.<minor>`. The
  images of `main` stay `amd64` only. `.npmrc` turns off the install
  scripts of dependencies for everyone, not only on Windows.
- **IM. The field `url` of MCP** (2026-12-22, unconfirmed). Decision 112.
  Every tool that names a page gives `url`, not only `search` and
  `read_page`, because a model links siblings and entries of the outline
  too. `uri` stays for reading the resource. The address comes from the
  request (`baseAddress()`), as in `/llms.txt`, and from the page
  addresses the application configured (`pageHrefOf()`). `/agents.md` has
  the same rule.
- **IN. The description of a folder in the settings** (2026-12-22,
  unconfirmed). Decision 113. Up to 240 characters on one line, set at
  `/settings/folders/<id>` and removed when it is left empty. Without a
  description the tile names what is inside, as before (EP said a folder
  has none, which no longer holds).
- **IO. Every setting in the backup** (2026-12-22, unconfirmed). Decision
  114. Both backups keep their own list of parts, because one is a shell
  script on the server and the other runs in the image; a test compares
  them. `library.previous.json`, the copy left by a new seed, stays out.
  The settling of a library without `visibility.json` is unchanged: it
  still opens every bundle, strict or not. For an archive from before this
  change the operator adds an empty file of version 2 and starts strict
  (`INSTALL.md`). The check of the image hides a bundle before the backup
  in place of the file of version 1 it wrote after the restore;
  `visibility-settle.test.ts` and `bundle-visibility.test.ts` cover the
  settling. The second copy of the plan is dropped (decision 42). With
  `library-seed.json` in the archive, a restore needs the same
  `OKF_LIBRARY` or `OKF_BUNDLE` as before, else the library is seeded anew;
  the first run of the image check showed it, and `INSTALL.md` says so.
- **IP. What a page reads, once per request** (2026-12-22, unconfirmed).
  Decision 115. The data lives in an object of the request and not in a
  cache across requests, so that visibility, comments and badges are always
  those of the visitor and of now. `BundleView` keeps the rows of the
  outline, not the tree, because MCP and hazards need no tree. The number
  of comments on embeds is not read while the reader sees the embeds as
  links, since it is not shown there. The start page of a bundle builds its
  contents from the same rows.
- **IQ. The index in a worker thread, readers keep the last version**
  (2026-12-22, unconfirmed). Decision 115. A request that is due waits at
  most 500 ms (`WAIT_MS`), so that a small library still shows a change at
  once, and a slow Git host holds nobody up for longer. In a large library
  the first visitor after a change therefore sees the version before it.
  Actions of the admin and "Read now" wait to the end, so that their page
  shows the change. A replaced fetched state stays for five minutes
  (`RETAIN_MS`) for requests that began with it. The first reading after a
  start is still waited for. The thread costs memory: its heap comes on top
  of that of the server.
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
- **IR. The search reads a match without its text** (2026-12-22,
  unconfirmed). Decision 115. `search()` first reads the columns that
  rank, filter and count every match, then the location and the excerpt of
  the hits it returns. The result stays the same, value for value. The
  wider ways of an empty search page use `countHits()`, which neither ranks
  nor reads a hit. The MCP search with tags still reads every hit, because
  the tags narrow the result after the search. The schema stays as it is.
- **IT. The long tests run at a release** (2026-12-22, unconfirmed).
  Decision 115, and in the sense of decision 111. Firefox, WebKit and the
  load test stand in `long.yml`, called by `release.yml` and started by
  hand; a push still runs Chromium alone. `OKF_BROWSER` chooses one browser
  for a whole run, because the tests share one server and its state. The
  load test has no limit of time: a shared runner is too uneven for it, so
  it fails only on a wrong answer. What must not grow is counted instead, as
  statements, in every check. The Git host of the tests is
  `git http-backend` behind a small server of Node, not a Gitea in Docker.
  `okf-mcp` now declares `okf`, and `okf-react` declares `react` and
  `react-dom` as peers, as their imports always needed.
- **IW. The search corrects a word that stands on no page** (2026-12-22,
  chosen by the user
  the same day, the details unconfirmed). Decision 115. The closest word of the index takes its
  place, one slip away, or two from ten letters on, with the same first
  letter, and the search page names both words. A word that is found, also
  as the start of another, is never changed. The words come from the FTS5
  vocabulary of the index, so the schema stays as it is, and only a word on
  a page the reader sees is taken, so that no hidden bundle shows through.
  Stemming was measured and left out: with it one more of 60 questions was
  answered within its bundle, and fewer whole questions in the library. No
  list of synonyms is kept, since the model covers them.
- **IX. Pages close in meaning for readers** (2026-12-22, chosen by the user
  the same day, the details unconfirmed).
  Decision 115. The search page and `/api/search` take the ranking that MCP
  has since decision 84, but in another order: pages with every word stay
  in front, and the ten closest pages (`CLOSE_PAGES`) follow, mixed by
  reciprocal rank fusion with those that hold any of the words. Ten,
  because the ranking has no threshold (GY) and 20 or 50 answered no
  more of the questions. They come only when the pages with every word are fewer than a
  page of hits. The numbers beside the bundles count the hits of the words
  alone, and the wider ways stay offered when no word is found. The filters
  are asked before the ranking chooses (`rankable()`). MCP is unchanged:
  it neither corrects words nor changes its order.
