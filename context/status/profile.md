# Status: Profile and extensions

What exists and since when, on the Structured Concept Profile, extension types, hazards, embeds, findings.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-01: rules for the whole library

The admin chooses at `/settings/rules` the bundle whose rules count for every
bundle and the bundles left out of them (decision 203, step 4, MY), kept in
`rules.json`. The page lists every rule of the bundles with the pages that
break it, the rules that cannot be applied, and the built-in ones. The
settings have a tile for it with the place `settings-rules`.
`check-bundle --rules <path>` checks with the rules of another bundle. Over
MCP a rule in a bundle that is not served leaves no trace. `cookbook-rules` in
HenniOKFExamples is the example. Tested in Chromium only.

## 2027-01-01: rules a bundle states itself

The extension `rules` (decision 203, step 3, determination MX) reads
pages of the type `OKF-Rule` with the block `x-okf-rule`. Their findings have
the code `own:<bundle>/<route>` and are computed from the index whenever
findings are shown, as `stale` is. They stand on the page of the findings, in
the counts of a bundle and a page, in `list_findings` and in `check-bundle`,
and never decide conformance. Tested in Chromium only.

## 2026-12-29: the vocabulary is easier to find

The settings have a tile for `/settings/vocabulary` in the area Library, with
the place `settings-vocabulary` for a picture of the layout (decision 186,
MC). `TagCloud` and `TypeCloud` show the other names beside a name, and the
page of a definition shows them below its description. Tested in Chromium
only.

## 2026-12-29: a shared vocabulary for types and tags

The extension `vocabulary` (decision 184, MB) reads pages of the types
`OKF-Typedef` and `OKF-Tagdef` with the key `x-okf-aliases`. The clouds, the
pages of a type and of a tag, the filters and the search, and MCP take the
other names together. The page of a type or a tag shows the definition above
the list. The admin chooses the shared bundle at `/settings/vocabulary`, kept
in `vocabulary.json`, and sees there what is not unified. The index has no new
column, the definitions are read from its front matter. The bundle and the
type of a page in these lists are links (decision 185). A first vocabulary for
the example bundles is `my-vocabulary` in HenniOKFExamples. Tested in
Chromium only.

## 2026-12-11: types in place of the role

- **Decision 73:** the viewer, its extensions and the profile are three
  layers. Step 1 of four is done: a map, a skill and a plugin are marked
  by their type, `OKF-Map`, `OKF-Skill` and `OKF-Plugin`, in every
  bundle. The register with the switches of the admin, the type
  `OKF-Hazard` with the relation `has-hazard`, and moving the profile out
  of the core follow (determination FY).
- **`@okfmono/okf`:** `extension-types`, `maps` (`ReadBundle.maps`, the
  findings `map-empty`, `map-entry`, `map-cycle`) and `cycles`. `scp`
  reads draft 0.2 without `role` and reports `scp-role-retired`.
- **`@okfmono/okf-index`:** schema 4, the module `maps`, `extension` of a
  page row, the table `map_entry`.
- **`@okfmono/okf-plugins`:** skills and plugins by their type. A plugin
  holds the skills its body links, with or without the profile.
- **`@okfmono/okf-mcp`, `@okfmono/okf-react`, OKF Viewer:** no role in
  `read_page` and in the panel "Concept", the `type` in `find_concept`.
- **`manuals/`:** the new bundle `okf-viewer-extensions` with the pages
  "Maps" and "Skills and plugins" of the profile. The bundle of the
  profile is draft 0.2. The manual, the article and the glossary follow.
- **`examples/`:** ten maps, three skills and a plugin carry their type,
  every bundle with the profile declares 0.2, `faulty-scp` shows
  `scp-role-retired`.
- **Tests:** `packages/okf/test/okf-maps.test.ts`, a bundle without the
  profile in `packages/okf-plugins/test/plugins.test.ts`.

## 2026-12-11: the register and the switches

- **Decision 73:** step 2 of four. The extensions `maps`, `skills` and
  `scp` stand in a register, and the admin switches each at
  `/settings/viewer` (determination FZ).
- **`@okfmono/okf`:** `extensions`, and `readBundle()` with the set that
  is on.
- **`@okfmono/okf-index`:** `buildIndex()` with `BuildOptions`, the list
  in `meta`, `indexExtensions()` and `extensionOn()`.
- **`@okfmono/okf-mcp`, `@okfmono/okf-next`, `@okfmono/okf-accounts`:**
  the tools `find_concept` and `bundle_maps` only while their extension is
  on, `extensions` in the descriptions for agents, the permission
  `extensions`.
- **OKF Viewer:** `/settings/viewer`, `extensions.json` in the data
  directory, a new index after a switch, no plugins while Skills and
  plugins is off.
- **`manuals/`:** the page "Extensions" for admins in the manual.
- **Tests:** `tests/extensions.test.ts`, `e2e/extensions.spec.ts`.

## 2026-12-11: hazards

- **Decision 73:** step 3 of four. A safety message is a concept of the
  type `OKF-Hazard`, and the relation `has-hazard` of the profile
  connects it with any concept (determination GA).
- **`@okfmono/okf`:** `hazards`, the extension `hazards`, the findings
  `hazard-level`, `hazard-image`, `hazard-block` and `scp-hazard-target`,
  the relation `has-hazard` with its inverse `hazard-of`.
- **`@okfmono/okf-index`:** `hazards`, `hazard` of a page row, schema 5.
- **`@okfmono/okf-react`:** `hazard-box`, `HazardIcon`, a block `warning`
  as a box.
- **`@okfmono/okf-mcp`:** `hazards` in `read_page`, the tool
  `bundle_hazards`.
- **OKF Viewer:** a hazard as a box, the hazards of a concept above its
  body, `/bundles/<slug>/hazards`, the tool "Hazards" of a bundle.
- **`examples/`:** the bundles with the profile hold their hazards as
  pages under `safety/hazards/`, `faulty-scp` raises the four findings.
- **`manuals/`:** the page "Hazards" in `okf-viewer-extensions`, the
  relation in the draft of the profile, the manual.
- **Tests:** `packages/okf/test/okf-hazards.test.ts`,
  `packages/okf-index/test/hazards.test.ts`.

## 2026-12-11: the profile as a package

- **Decision 73:** step 4 of four. The reader of the profile is the
  package `@okfmono/okf-scp` (determination GB).
- **`@okfmono/okf`:** no module `scp`; `ReadOptions.readers`,
  `BundleReader`, `ReadBundle.parts`.
- **`@okfmono/okf-index`:** stands on `@okfmono/okf-scp` and hands its
  reader to the core.
- **Tests:** `packages/okf-scp/test/`.

## 2026-12-11: embeds

- **Decision 75:** a page takes in the text of another concept with a
  link of the title `embed` alone in its paragraph (determination GD).
- **`@okfmono/okf`:** `embeds`, the extension `embeds`, the edge kind
  `embed`, the findings `embed-...`, and `headingId()` and `sections()`
  in `markdown`.
- **`@okfmono/okf-scp`:** the finding `scp-embed-language`.
- **`@okfmono/okf-react`:** `embed-frame`, `RenderContext.embed` and
  `headingShift`, the group "Embed it" of "Linked from".
- **`@okfmono/okf-mcp`:** `embeds` and `resolved` in `read_page`.
- **OKF Viewer:** embeds set in on the reading page, the switch
  "Embeds" with "Resolved" and "Source", the cookie `okf-embeds`.
- **`examples/`:** the copies with the profile embed their hazards where
  the blocks stood, `faulty-scp/embeds/` shows the findings.
- **`manuals/`:** "Embeds" in `okf-viewer-extensions`, "Embedded texts"
  in the manual.
- **Tests:** `packages/okf/test/okf-embeds.test.ts`,
  `packages/okf-scp/test/embed-language.test.ts`, the embeds in
  `e2e/extensions.spec.ts`.

## 2026-12-11: the forms of a safety message

- **Decision 76:** a safety message is subtle or follows ISO 3864 or
  ANSI Z535.6 (determination GE).
- **`@okfmono/okf-styles`:** `HAZARD_FORMS`, the value `hazardForm`, the
  attribute `data-hazard-form`.
- **`@okfmono/okf-react`:** the three forms and the safety colours
  `--okf-safety-*` in the style sheet, the choice in the editor of a
  variant.

## 2026-12-11: the safety messages as in the earlier viewer

- **Decision 77:** structure, folding, the sign of a notice and the
  preview (determination GF).
- **`@okfmono/okf`:** `WarningBlock.environment`.
- **`@okfmono/okf-styles`:** `hazardsCollapsible` and `noticeSign` with
  their attributes, folding preset in Elegant.
- **`@okfmono/okf-react`:** `collapsible-hazards`, the new structure of
  `hazard-box`, the tab "Safety messages" and the preview of the editor.
- **OKF Viewer:** `CollapsibleHazards` in the layout.

## 2026-12-10: the profile for agents, and its documentation

- Step 5 of decision 63, the last: MCP gives the concept of a page,
  `find_concept` and `bundle_maps`; the skill, the handbook (page
  "Concepts with an id", the tools) and `knowledge/` (page "The
  Structured Concept Profile") describe it. Determination FQ,
  unconfirmed. The plan of decision 63 is done. Open: a main map at the
  root, map entries by id, maps that link other bundles, the questions
  of the draft.

## 2026-12-10: fixes after a review of the profile

A code review of the five steps of decision 63 found eight points. Fixed
(decision 67, determination FS): `scp-revision-decreased` is reported
once and the lower revision taken over; a relation between two pages of
one concept shows; the nodes of `mapTree()` have ids of their own below a
linked map; the text of `scp-version-unknown` for a version without
quotes; the class `okf-concept` has its rule; comments and ratings on an
id the index no longer finds are adopted to the page at their last
address, and `adoptable()` asks once for each place. Not fixed yet:
`read_page` of MCP picks copies, translations and relations before it
leaves out the bundles an agent may not see. No application limits the
bundles of an agent today, so this shows nowhere.

## 2026-12-10: skills and plugins in the profile

- **`manuals/okf-structured-concept-profile/`:** the page "Skills and
  plugins" defines the roles `skill` and `plugin`; a plugin names its
  skills with `contains`. Maps, the overview, the open questions and the
  skill `scp-bundle-authoring` follow.
- **`@okfmono/okf`:** `SCP_ROLES` holds `map`, `skill` and `plugin`; the
  details of a page name the role. Nothing else reads skills or plugins
  yet. Decision 68, determination FT.

## 2026-12-10: findings per bundle

- **`apps/bundle-viewer`:** the page `/bundles/<slug>/findings` shows the
  findings of one bundle by file, with conformance, counts and a filter by
  severity and code, `stale` of now included, without paths of the server.
  The bar of a bundle has a fourth button "Findings" and the counts, a
  page with findings names their number and leads to its section.
  `/about` and `/status` name the bundles with findings in a table and
  list only the findings of the sources. Decision 69, determination FU.
- **`@okfmono/okf-react`:** `FindingsByFile`, `FindingFilter`,
  `FindingCounts`, `FindingSummary`, the icon `FindingIcon`.
- **`@okfmono/okf-index`:** `bundleFindings()`.
- **`@okfmono/okf-mcp`:** the tool `list_findings`.
- **Tests:** the browser tests read `examples/faulty-okf` in the folder
  Lamps of their library.

## 2026-12-09: the profile in the index and on a page

- Step 2 of decision 63: the index keeps the declaration of the
  Structured Concept Profile, the id, revision, language and role of each
  concept, its relations and the entries of its maps (schema version 2);
  `profile` of `@okfmono/okf-index` finds the places of an id and the
  relations of a page across bundles. The panel "Concept" stands in the
  details of a page, `/concept/<id>` leads to the best place of an id or
  lists them. Determination FL, unconfirmed. Open: steps 3 to 5 (copies
  across bundles with "Also in", translations, `scp-revision-diverged`,
  comments on the id; maps as navigation; MCP and the documentation).

## 2026-12-09: the profile across bundles

- Step 3 of decision 63: copies that differ, outdated translations and a
  revision that went down are findings across bundles. The panel
  "Concept" shows the copies ("Also in") with their comments and the
  translations, a page behind the newest revision has a notice, and
  comments and ratings on a concept hang on its id and language. Schema
  version 3. Determination FN, unconfirmed. Open: step 4 (maps as
  navigation) and step 5 (MCP and the documentation).
