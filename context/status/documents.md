# Status: Documentation and examples

What exists and since when, on the bundles of `manuals/`, articles, screenshots, example and faulty bundles.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-01: a chapter on rules in the handbook

`manuals/developer-handbook` has a folder `rules/` with eight pages and a fifth
map, Write a Rule (decision 204, determination MZ). Rule pages come with nine
examples, rules in code with five. `tests/rules-guide.test.ts` runs all of them.

## 2027-01-01: an entry point with what is new

`manuals/welcome-to-the-okf-viewer` explains OKF and SCP in plain words, leads
to the documentation and tells what is new in each release (decision 201,
determination MT). The welcome page links to it. An admin of a library that
already exists sorts it into a folder at `/settings/folders` and puts it in
focus.

## 2026-12-31: a series of seven articles

`manuals/introducing-okf-viewer` has a new part 4, `two-tours-one-gallery.md`,
on maps with My Virtual Gallery as its example (decision 198, determination
MQ). The former parts 4 to 6 are parts 5 to 7.

## 2026-12-28: the handbook for developers

`manuals/developer-handbook` has 54 pages in folders by topic and four maps
over them, Make a Layout, Change the Viewer, Build Your Own App and Write a
Converter (decision 179, determination LV). Seven pages are new, the others
come from four bundles that are gone. The six pages for admins on converters
stand in `okf-viewer-documentation/converters/`, and the Admin Handbook has a
chapter for them.

## 2026-12-28: the documentation as three manuals

`manuals/okf-viewer-documentation` has 56 pages in folders by topic and three
maps over them, Up and Running, User Manual and Admin Handbook (decision 171,
determination LN). `INSTALL.md` leads to its pages. The comparison with
Obsidian is a detail page of `introducing-okf-viewer`.

## 2026-12-26: the guide to knowledge sources in two parts

`manuals/connect-knowledge-sources` has a part for admins, from the first try of
a converter to its operation, and one for developers, with a second example, tests,
Docker and a reference. Decision 153, determination KZ. Not tried: the unit
for systemd on a running server, and publishing an image for two processors.

## 2026-12-26: a series of six articles

`manuals/introducing-okf-viewer` has a new part 3, `okf-as-a-contract.md`,
on converters for tables and Obsidian vaults, with four detail pages
(decision 150, determination KW). The former parts 3 to 5 are parts 4 to 6.

## 2026-12-25: a guide to sources of one's own

`manuals/connect-knowledge-sources` is the last of the five steps of
decision 144 (determination KQ): the idea of OKF as an interface, the
converter for Obsidian, a service in one file, a converter with the
framework, and the reference of the interface. `tests/source-guide.test.ts`
runs the service and the converter that the pages quote. Not tried:
publishing to a repository on a real host with a token.

## 2026-12-25: a gallery of famous paintings

`examples/my-virtual-gallery` holds paintings since 1500, their painters,
styles and museums, six pages on the art market and two maps (decision 143,
determination KK). The facts were not reviewed by a person yet, so no page
carries `verified`.

## 2026-12-25: a bundle on changing the viewer in its code

`manuals/enhance-okf-viewer` has its first section, "Create an individual
layout": what a layout can change, the layout Harbour by hand, the layout
Greenhouse with an agent, and the way to the readers (decision 141,
determination KI). Both layouts were built, checked and looked at in the
running viewer. They do not ship.
`apps/bundle-viewer/test/layout-manual.test.ts` checks the code that the
chapters quote.

## 2026-12-24: a cover for the skills

`examples/okf-review-skills` has a cover photo from Magnific: a pen for the
skill that writes, three measuring tools for the skills that review.

## 2026-12-23: the tutorial, building with an agent

The chapters `step-6-build-with-an-agent` and `step-7-change-with-an-agent`
show two real runs of a coding agent, with the request, the result and what
to check (decision 129, determination JS). The folders of the same names
hold the application, a list of the pages that are stale, due within 30
days, a draft or deprecated.

## 2026-12-22: the tutorial, reference and images

`manuals/build-your-own-okf-app/packages/` has one page per package with
the modules an application calls most, `pitfalls.md` the known stumbling
blocks. `tests/tutorial.test.ts` compares the pages with the exports of the
packages (determination JQ). The covers of the tutorial and of the Team
Handbook come from Magnific.

## 2026-12-22: the tutorial, the proposals of step 5

An agent proposes a new text for a page of the Team Handbook with the tool
`propose_page`, an admin accepts or rejects it at `/proposals`
(determination JP). The wiki writes the page, its provenance and the log.
`OkfMcpOptions` got `tools`, with which an application adds its own tools to
`mcpRoute()`. Open: reference pages and cover images.

## 2026-12-22: the tutorial, step 5 without proposals

The chapter `step-5-team-wiki` and its code: accounts with roles, comments
and the route `/mcp` with keys, on the pages and routes of
`@okfmono/okf-next`. Only signed-in accounts read.

## 2026-12-22: the tutorial, step 4

The chapter `step-4-agents` and its code: the command `mcp` serves an agent
over stdin and stdout, with the tools of `@okfmono/okf-mcp` and an own tool
`sync_wiki`. Claude Code connects to it. A conversation with a model was
not tried.

## 2026-12-22: the tutorial, step 3

The chapter `step-3-read` and its code: a website in Next.js on the index,
with its own colors, the search, the images of a bundle and the provenance
of a page. The bundles without a cover show a larger title.

## 2026-12-22: the tutorial, step 2

The chapter `step-2-search` and its code: the command line gets the
sources of `wiki.json`, `sync` and `search`.

## 2026-12-22: the tutorial, step 1

`manuals/build-your-own-okf-app` with its first chapter and the code in
`tutorial/step-1-check`, a command line that lists and checks a bundle
(decision 127, determination JO).

## 2026-12-20: the reference of the UI components

`manuals/okf-ui-components` documents the React components of
`@okfmono/okf-react` and of `apps/bundle-viewer/src/components/` for
developers (determination IF): how they get data and labels, which run in
the browser, the style sheet with its tokens and classes `okf-*`, how OKF
and Playground restyle the same markup, and one reference page per group
of components. It stands in the folder Documentation of both library
files, and `tests/manuals.test.ts` reads it. When a component changes, its
page changes along. Its cover photo comes from Magnific.
Each reference page ends with "How they look": a picture of each
component in OKF and in Playground, 163 pictures of 81 views, taken by
`apps/bundle-viewer/scripts/component-screenshots.mjs`
(`npm run screenshots:components`, determination IG). Components the
example library cannot show (sign up, e-mail, captcha, plugins, the
notices of an empty library) and those the viewer does not use
(`BundleFilter`, `FindingGroups`, `StyleDialog`) are named without one.

## 2026-12-19: a series of five articles

`introducing-okf-viewer` is a series of five articles for Medium
(decision 103, determination IB). New are part 2,
`a-library-of-bundles.md`, and part 5, `beyond-plain-okf.md`, the detail
pages `comments.md`, `plugins.md`, `hazards.md`, `maps.md`, `embeds.md`
and `concepts.md`, eight glossary terms, six infographics and two cover
photos. Open: `npm run screenshots` renews only the pictures of the articles
that share a name with one of the documentation, the other new
screenshots are taken by hand.

## 2026-12-19: a third article, on roles and visibility

`introducing-okf-viewer` has a third article, on the roles, the user
management and the visibility of bundles, with the detail pages
`roles-and-accounts.md` and `visibility.md` and a new cover photo. Every
article ends with a section that thanks the reader (decision 102). The
screenshot script takes the settings page of the visibility of bundles.

## 2026-12-19: the documentation as two bundles

`knowledge/` is deleted. Its consumer rules, finding codes and package
graph live on in `context/` (determination HZ). `manuals/` holds four
bundles: `okf-viewer-documentation` (Getting started with the
installation, Guests, Users, Agents, Admins, Publishing, a glossary),
`introducing-okf-viewer` (two articles in the style of Medium, ten detail
pages, a glossary) and the two specifications. The quickstart, the
manual, the guide for publishers and `introducing-henniokf` are gone
(decision 100). The example library names the folder Documentation, the
image copies `manuals/` only, and `tests/manuals.test.ts` reads the four
bundles. The screenshots were taken again in the new look.
The five bundles `faulty-…` moved from `examples/` to `faulty-examples/`
(decision 101), a source of its own in both library files, in the folder
Faulty bundles.

## 2026-12-15: a guide for publishers

The bundle `manuals/henniokf-publishing`, "Publishing Bundles with the
OKF Viewer", describes the viewer and its features for people who make
their bundles available to others: what readers get, preparing a
bundle, the extensions, running the viewer, sources, the library,
people and access, agents and plugins, a comparison with Obsidian and
Obsidian Publish, and a checklist. It stands in the folder Knowledge of
`examples/library.json` and `examples/library-github.json`. On a viewer
that was seeded earlier, an admin adds it to its folder at
`/settings/folders`. Determination HK.

## 2026-12-15: the guide for publishers in full, pictures anew

On the user's request the guide `manuals/henniokf-publishing` gains the
folder `features/` with seventeen pages, one per area of the viewer,
from the start page to the settings. "What readers get" became an
overview of every feature with links there. `scripts/manual-screenshots.mjs`
was broken by the repeated password of the forms and showed the welcome
page in place of the start page. It is repaired, takes eleven pictures
for the guide alone, and its run renewed the pictures of the manual and
the quickstart. The pictures of the article `introducing-henniokf` were
left as they are, since the article is published elsewhere.

## 2026-12-11: the second article and the documentation

- **`manuals/introducing-henniokf`:** the article "Four switches and a
  plain core" is the second part of the series, the article on the
  profile the third, with the detail page "Extensions and hazards" and
  17 screenshots. Decision 74, determination GC.
- **Later the same day:** the second part is titled "Five switches and a
  plain core", explains skills and plugins first, has a section on
  embeds, and none of the three parts refers to unpublished earlier
  states. Its screenshots, those of the hazards in the handbooks and the
  picture of the page Extensions show the subtle form of the safety
  messages and five extensions.

## 2026-12-11: the handbooks after decision 73

- **`manuals/henniokf-manual`:** the pages "Hazards" and "Maps" for
  readers, the extensions in "What the viewer does", the hazards in the
  working rules for agents, eight new pictures.
- **`manuals/henniokf-quickstart`:** safety messages and reading paths in
  "Using it every day", three words in the glossary.
- **Screenshots:** every picture of the two handbooks is taken anew. The
  pictures of the article `introducing-henniokf` are left as they were.

## 2026-12-10: sample folders with faulty bundles

- **`examples/`:** the folder Machines of `library.json` and
  `library-github.json` is OKF Samples (`okf-samples`); SCP Samples
  (`scp-samples`) is new and holds `fina-s1-scp` and `fina-s2-scp`.
  Five bundles break the rules on purpose: `faulty-okf`,
  `faulty-okf-no-index`, `faulty-scp`, `faulty-scp-copy` and
  `faulty-scp-root`. Together they raise every finding code but
  `path-case-clash`, `scp-revision-decreased` and those of the
  application; `tests/examples.test.ts` checks which codes each raises.
  Decision 66, determination FR.

## 2026-12-10: German translations of the espresso machines

- **`examples/`:** `fina-s1-scp-de` and `fina-s2-scp-de`, German
  translations of `fina-s1-scp` and `fina-s2-scp` as parallel bundles,
  with the concept ids, revisions and relations of the English pages and
  the root language `de`, in the folder SCP Samples of `library.json` and
  `library-github.json`. Decision 70, determination FV.
- **Tests:** `tests/examples.test.ts` compares each translation with its
  English bundle, checks that the German manuals share a text exactly
  where they share an id, and finds no finding `scp-…` in one index of
  all four.
- **Dependencies:** `postcss-selector-parser` is overridden to 6.1.6
  (Dependabot alert, from another thread).

## 2026-12-10: the bundles with the profile in one bundle

- **`examples/`:** `fina-scp-combined` unites `fina-s1-scp`,
  `fina-s2-scp`, `fina-s1-scp-de` and `fina-s2-scp-de`, a folder for each,
  a shared page only once, with four maps for the former bundles, in the
  folder SCP Samples. It raises no finding `scp-…`, alone or with the
  four, and twelve `link-broken` for links of the Fina S2 to shared
  pages. Decision 71, determination FW.
- **Tests:** `tests/examples.test.ts` compares every concept with its
  former page and checks the maps and the findings.

## 2026-12-09: a second article, on the profile

- `manuals/introducing-henniokf` holds a second article,
  `structured-concept-profile.md`: why the OKF Structured Concept Profile
  exists, what it adds, what it is meant to do in the OKF Viewer and for
  agents (described as planned, since no package reads the profile yet),
  and why it stays simple. Its examples use readable URNs and it explains
  why `urn:uuid:` is recommended. A generated photo
  `photo-two-machines.jpg`; five terms more in the glossary.
