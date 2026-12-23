# Status: Agents and plugins

What exists and since when, on MCP, descriptions for agents, skills as plugins, plugin releases.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2026-12-23: the plugin releases as a tile

`/settings` shows the plugin releases as a tile with a picture for each of
the three layouts, and `/settings/plugins` leads to every plugin, its
source and its skills (determination JV).

## 2026-12-23: skills for bundles, tried with agents

`examples/okf-review-skills` has a fourth skill, for writing or extending a
bundle, and its checklists name every finding of a bundle, hazards and
embeds among them. `/settings/plugins` names a skill without a description
(decision 130, determination JT). The skills were used by agents for the
first time, 15 runs with one model, each once
([the report](../../test-support/plugins/agents.md)). Not tried: a plugin
installed in Claude Code or Codex that an agent then uses.

## 2026-12-22: MCP comments on a section

`comment_on_page` takes `section`, and the comment then stands at the
heading of that section in the comment mode (decision 123, determination
JK). The `url` of a comment opens the page at its place. It was tested with
the client of the SDK and in the browser, not with an agent.

## 2026-12-22: an agent connects itself, `/connect.md`

`/connect.md` leads a language model through adding the MCP server, taking
the skills and proving both, with the prompts for it. `/welcome` shows the
prompt with a button that copies it (decision 125, determination JM). The
commands without a key were run with Claude Code 2.1.356 and Codex 0.179.0
against a local viewer, Claude Code reported "Connected". No agent has
followed the page in a conversation yet.

## 2026-12-22: MCP names the related pages

`read_page` gives under `related` the pages the reading page shows below
its text, up to three of the same bundle (decision 124, determination JL).
The viewer hands them in as the option `related` of the MCP server. It was
tested with the client of the SDK and a ranking of the test, not with the
model and not with an agent.

## 2026-12-22: a removed bundle stays hidden in the plugins

A hidden bundle that leaves the library keeps its level for the plugins and
the skills over MCP that were made from it (decision 126, determination JN).

## 2026-12-22: plugins without content of hidden bundles

A plugin with a skill or a reference from a bundle that is hidden from the
reader is missing for that reader, in every version that holds it (decision
122, determination JJ). Before, only the bundle of the plugin itself counted.

## 2026-12-22: MCP offers the skills of approved plugins

A client that knows the Skills extension of MCP gets the skills of the
approved plugins from `/mcp`, with their references, beside `okf-reading`
(decision 120, determination JH). The plugins stay. For every other client
the new tool `read_skill` names the skills and the ways to take them
(decision 121, determination JI). It was tested with the client of the SDK
and with the app server of Codex 0.179.0, not in a conversation with an
agent. Claude Code 2.1.356 connects, its list of skills was not looked at.

## 2026-12-22: MCP gives the images of a page

`read_page` lists under `images` the images of the bundle its text shows,
and the new tool `read_image` gives one of them to look at, an SVG as its
source (decision 119, determination JG). It was tested with the client of
the SDK, not with an agent. The images of a hazard (`sign`, `symbol`) and
of the front matter are not listed.

## 2026-12-22: MCP links to a section

`read_page` gives each section of a page a `url` that opens the page at its
heading, and the instructions, the skill `okf-reading` and `/agents.md` tell
the agent to link it when a statement comes from one section (decision 118,
determination JD).

## 2026-12-22: `search` of MCP without a query is faster

Without `query` the tool `search` builds the location, the markers and the
excerpt only for the pages it answers, not for every match. The answers
are the same, `total` included. On a synthetic bundle of 5,000 pages with
limit 20 a call took 56 ms instead of 2,430 ms (medians on one machine).
What remains is mostly reading and sorting the pages of the bundle. With
`query` nothing changed.

## 2026-12-22: the tools of MCP give web addresses

Every page and bundle an answer of `/mcp` names carries its address for
people as `url`, beside the `uri` of the resource. The instructions of the
server, the skill `okf-reading` and `/agents.md` tell the agent to link
with `url` and never to show `okf://` (decision 112, determination IM).

## 2026-12-22: the descriptions for agents know MCP without a key

`/agents.md`, `/llms.txt` and `/openapi.json` say at the request whether
MCP serves reading without a key (`OKF_MCP_PUBLIC`). Before, they always
demanded one.

## 2026-12-21: MCP without a key, `OKF_MCP_PUBLIC`

With `OKF_MCP_PUBLIC=true` `/mcp` serves a request without an API key as a
guest: the bundles of the level everyone, the reading tools, no comment
tools, limited per address (decision 109, determination IJ). Without the
setting every request needs the key of an agent, as before. The
documentation, `INSTALL.md`, the Compose file for a VPS and the OpenAPI
description say so.

## 2026-12-15. PL07

The Viewer shows optional and required MCP access before download.
The release checks, archives and live read tests cover determination HL.
The [client tests](../../test-support/plugins/clients.md) distinguish
installation and tool access from model invocation.

## Plugin distribution

[The specification](../../plugin-distribution.md) and
[implementation plan](../../plugin-distribution-plan.md) describe sharing
one Viewer URL with Claude Code and Codex users. The Editor remains
separate. Decision 86 records the five approved choices.

PL00 uses the configured origin and preserves previous Codex downloads.
The [PL01 matrix](../../test-support/plugins/clients.md) records local CLI
installations and open checks.

PL02 now prepares versioned archives for review without changing public
downloads. Both CLIs installed the two local examples. A new Codex app
server reported three and two enabled skills respectively. Hosted
Claude checks, interactive sessions and the Editor contract remain open.

PL03 adds an opt-in release store, admin review and versioned ZIPs.
Both Docker backup paths include the store. PL04 still needs the shared
resolver, legacy rewrites, descriptors and latest redirect. Keep live
deployments on the existing configuration until PL06 migration.

PL04 adds the first landing page, installation documents, a temporary
redirect and a proxy rewrite for old file paths. PL05 covers the client
instructions on the page, copying the link, the file inventory and the
remaining client checks. The trial still requires explicit activation.

PL05 provides the bilingual plugin page with copy fallback, a verified
file list and keyboard-accessible instructions. Both CLIs installed,
updated, reverted and removed a local example. Public HTTPS registration,
desktop use and model invocation are still open. PL06 starts with a
migration inventory and dry run.

PL06 has a local migration and recovery rehearsal, including measured
standalone delivery and legacy URL checks. See
[the report](../../test-support/plugins/recovery.md). Actual client owners,
VPS measurements and the production rollout remain unverified.

An admin can block one older version of a plugin at `/settings/plugins`
(determination HM). The Codex block falls back to `shasum` on macOS. The
user confirmed the determinations HE to HJ and HL on 2026-12-15.

## 2026-12-15: plugins only after approval

Decision 87 removes what served a state before the releases. The viewer
offers approved plugins only. The export without approval, the switch
`OKF_PLUGIN_RELEASES`, the report and batch import of earlier plugins and
`pluginsRoute()` are gone. An approval works over HTTP on the loopback
host (determination HN). To suspend downloads an admin switches the
extension off. On a deployed viewer the plugins disappear with this
version until an admin approves them. The measurements in
[the report](../../test-support/plugins/recovery.md) were taken with the
batch import and were not repeated. Still untested: Claude Code against a
public HTTPS marketplace with `archive` and `sha256`.

The functions of `@okfmono/okf-plugins` that built plugins without a
review (`pluginsOf()`, `pluginsOfBundle()`, `pluginArchive()`,
`marketplaceFiles()`, `marketplaceArchive()`) are removed as well, at the
user's word on 2026-12-15. Their tests use `pluginCandidates()`,
`pluginFiles()`, `assembleMarketplace()` and `zipFiles()`.

## 2026-12-14: the search answers whole questions over MCP

The tool `search` of the MCP server lets the pages that hold any of the
words follow when too few hold every word, without the stop words of
English and German, and names the mode in its result. Words quoted
together are searched as a phrase, for readers too. The search of a
reader is otherwise unchanged. Determination GU.

## 2026-12-12: fewer and stronger MCP tools

- **Decision 81:** after the tools of another MCP server for OKF bundles
  (determination GI).
- **`@okfmono/okf-mcp`:** the description of `search` names the bundles,
  types and tags; `search` with `tags` and without words;
  `bundle_overview`; `recent_changes`; `read_page` with `section`,
  `sections` and `siblings`. `page_links`, `bundle_outline`, `list_tags`
  and `pages_with_tag` are gone, nine tools of reading remain.
- **`@okfmono/okf-index`:** `recent` with `recentPages()`.
- Open: `recent_changes` does not read `log.md`; the tools are not tried
  with a small model.

## 2026-12-10: skills as plugins

- **`@okfmono/okf-plugins`:** new. Makes plugins for Claude Code and
  Codex from the concepts with `role: skill` and `role: plugin` in the
  index, a marketplace as one file and as a directory, a zip file
  without a clock and the instructions for an agent (decision 72,
  determination FX).
- **`@okfmono/okf-next`:** `plugins-route` with `GET /plugins/<file>`,
  the paths of the plugins, and `pluginsPath` for `/agents.md`.
- **OKF Viewer:** the page `/plugins`, the route `/plugins/[file]`,
  "Plugins" under "Explore", the tool "Plugins" of a bundle with a
  plugin, a line on the page of a skill or a plugin. `/llms.txt`,
  `/agents.md` and `/openapi.json` name the plugins.
- **`examples/okf-review-skills`:** three skills, a plugin concept, four
  reference pages and a guide, in the folder SCP Samples. On a VPS the
  admin sorts it into its folder at `/settings/folders`.
- **Tests:** `packages/okf-plugins/test/plugins.test.ts`, the route in
  `apps/bundle-viewer/test/app.test.ts`, the bundle in
  `tests/examples.test.ts`.

## 2026-12-07: descriptions for agents

- **`@okfmono/okf-next`:** `contract` and `contract-route`;
  **`@okfmono/okf-mcp`:** `agents` (determinations CD to CF).
- **The bundle viewer:** `/llms.txt`, `/agents.md`, `/openapi.json` and
  `src/lib/contract.ts` with the list of its routes.
