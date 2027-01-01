# Decisions: Profile and extensions

Decisions and determinations on the Structured Concept Profile, extension types, hazards, embeds, findings.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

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
184. **One vocabulary for the types and tags of all bundles** (2026-12-29).
   The user wants to store definitions of types and tags in a bundle, with
   other names, a short description and a long text that folds, and wants to
   unify what bundles define differently. An admin chooses one bundle as the
   shared vocabulary, which wins over the definitions of single bundles.
   Bundles can be left out. A list shows deviations and missing definitions.
   The viewer never writes into a bundle.
185. **The bundle and the type of a result are links** (2026-12-29). On the
   list of a tag the user wants to click on the bundle and on the type of
   each page.
186. **The vocabulary has a tile, and the other names show in the clouds**
   (2026-12-29). The user could not find `/settings/vocabulary` and did not
   see the other names on the pages of types and tags. The settings have a
   tile for it, and the lists of all types and all tags name them. Details in
   MC.

## Determined by Claude, unconfirmed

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
- **FQ. The profile for agents and in the documentation** (decision 63,
  step 5): `read_page` of MCP gives `concept` (id, revision, language,
  role, relations, copies, translations, a page of a higher revision),
  leaving out what lies in bundles the agent may not see; `list_bundles`
  names the profile; `find_concept` and `bundle_maps` are new read-only
  tools; the skill `okf-reading` has a section on concepts with an id.
  The handbook gains the page "Concepts with an id" for guests,
  `knowledge/` the page "The Structured Concept Profile".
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
- **MB. How definitions of types and tags are written and which one counts**
  (decision 184, 2026-12-29, unconfirmed). The types are `OKF-Typedef` and
  `OKF-Tagdef`, with the prefix of the other extension types, and the key is
  `x-okf-aliases`. A name comes before an alias, the shared vocabulary before
  the bundle. A name that pages in view still stand under, such as those of a
  bundle left out, is taken as it is before it is looked up as an alias. A
  definition in a bundle the reader may not see counts for nothing, neither
  its text nor its aliases. A word of a search is widened only by the names
  of tags in the shared vocabulary. Types work as a filter. One definition
  starts open, several start closed. The page `/settings/vocabulary` is
  reached from the row in Viewer Configuration and from a tile of the
  settings (decision 186). The graph keeps the types as written.
- **MC. Where the tile of the vocabulary and the other names stand**
  (decision 186, 2026-12-29, unconfirmed). The tile stands in the area Library
  after Sources and Folders, only while the extension is on. The choice of
  what stands in focus then has the row below for itself. OKF, Rhino, Cortex
  and Cookbook have a picture for the place `settings-vocabulary`, Playground
  shows the one of OKF. In the clouds the other names stand in small print
  after the count, outside the link. A name that several bundles define on
  their own shows none there.
- **MX. How a rule page is read and what it finds** (decision 203, step 3,
  2027-01-01, unconfirmed). `severity` and `require` are needed, without
  `for` a rule is about every concept of its bundle. A block with an unknown
  key or value is not applied at all. `min` is 1 unless the rule says
  otherwise, also beside `max` and `one-of`, so that `min: 0` makes a field
  optional. `one-of` compares the spelling exactly, types and tags do not
  regard case. A concept has one finding per rule, whose text is the
  description with the conditions that do not hold in the words of the block.
  On the page of findings the filter shows the title of the rule in place of
  its code. `rule-invalid` is a warning.
- **MY. How shared rules count** (decision 203, step 4, 2027-01-01,
  unconfirmed). The shared rules count beside those of a bundle, none wins
  over the other. One bundle can be chosen, not several. A reader who does not
  see it has no finding of its rules. A shared finding says "Rule for all
  bundles". The built-in rules are only listed at `/settings/rules`, folded.
  `check-bundle --rules` does not check the bundle with the rules itself,
  unless it is among those checked, and ends with 2 when the path holds no
  bundle or several. The pictures for the place `settings-rules` were made
  with an AI image generator, Playground shows the one of OKF.
