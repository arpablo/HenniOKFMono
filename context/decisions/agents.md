# Decisions: Agents and plugins

Decisions and determinations on MCP, descriptions for agents, skills as plugins, plugin releases.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

33. **Comments in the MCP tools** (2026-12-08). Determination EC.
34. **Determination EC confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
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
86. **Plugin distribution** (2026-12-15). Keep authoring in a separate
    Editor. At migration approve the existing public plugins once and
    freeze the marketplace name. Start unversioned plugins at 1.0.0
    and increment the patch for approved changes. Keep five approved
    versions. Defer a Git marketplace for Codex. See section 9 of
    [the specification](../../plugin-distribution.md).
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
109. **MCP reads without a key, on request** (2026-12-21). The user: "Ich
    möchte, dass lesende MCP Zugriffe auch ohne Token funktionieren. Wie
    bei OKF_VISIBILITY_STRICT soll das aber einstellbar sein." The name
    `OKF_MCP_PUBLIC` the user confirmed ("der name passt"). With
    `OKF_MCP_PUBLIC=true` a request to `/mcp` without an `Authorization`
    header is served as a guest: the bundles of the level everyone, the
    reading tools, no comment tools. Without the setting nothing changes.
    Determination IJ.
112. **MCP answers carry web addresses** (2026-12-22). A client had linked
    pages with `okf://`, which its interface blocked. The user agreed to a
    field `url` in the tools, the rule in the instructions of the server
    and in the skill `okf-reading`. Determination IM.

119. **MCP gives the images of a page** (2026-12-22). The user asked what
    MCP cannot do yet and said yes to starting with the images: an agent
    saw only the link to an image in the text, never the screenshot or
    the diagram. Determination JG.
120. **Skills over MCP too** (2026-12-22). The user: "Mach erst 2 mit den
    skills. Wenn der Client es unterstützt, biete die skills auch über mcp
    an." The skills of approved plugins are served over `/mcp` beside the
    plugins, which stay as they are. Determination JH.
121. **The client chooses its way to the skills** (2026-12-22). The user:
    "Biete dem Client an, die für ihn beste Integration zu nutzen. Zeige
    ihm was du liefern kannst. Er kann das ja dann selbst entscheiden."
    Determination JI.
122. **No hidden content in the downloads of the plugins** (2026-12-22). A
    plugin could hold skills or references of a bundle that is hidden from
    the reader. Asked whether to close this gap, the user said yes.
    Determination JJ.
123. **Comments on a section over MCP** (2026-12-22). The user, on the list
    of what MCP cannot do yet: "Mach dann noch 3. Abschnitte kommentieren
    und 4 Verwandte Seiten nennen". Determination JK for the comments.
124. **MCP names the related pages of a page** (2026-12-22). The user chose
    it from the list of what MCP lacks: "Mach dann noch 3. Abschnitte
    kommentieren und 4 Verwandte Seiten nennen". `read_page` gives the
    pages the viewer shows below the text. Determination JL.
125. **A page with which an agent connects itself** (2026-12-22). The user
    wanted a page an agent reads to load the MCP server and the skills, as
    `/install.md` does for installing, with the prompt for the agent, and
    built into the intro page. Determination JM.
126. **A hidden bundle that left the library stays hidden in the plugins**
    (2026-12-22). With the bundle gone from the library, plugins with its
    content were offered to everyone again. Asked whether to fix it, the
    user said yes. Determination JN.
130. **Better skills for bundles** (2026-12-23). Asked how the skills can
    improve, the user chose four of the points offered: bring the review
    skills up to date, try the skills with real agents, offer a skill for
    writing bundles, and point the admin to a skill without a description.
    Scripts inside skills wait. Determination JT.

## Determined by Claude, confirmed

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

On 2026-12-08, confirmed with decision 47:

- **CD. The descriptions for agents** are ported as they are: `/llms.txt`,
  `/agents.md` and `/openapi.json`, open, without data, with the base
  address of the request. The pure part (`contract`) and the routes
  (`contract-route`) are in `@okfmono/okf-next`, the text of `/agents.md`
  in `@okfmono/okf-mcp` (`agents`), as a function with the name of the
  application and of the server instead of a page of a documentation.
- **CE. The variable of the key** an agent is asked to set is named after
  the server: `OKF_BUNDLE_VIEWER_KEY`.

## Determined by Claude, unconfirmed

- **JV. The tile of the plugin releases** (2026-12-23, unconfirmed). The
  user asked for a tile with a picture instead of the text link at
  `/settings`, for a picture in each layout, and for ways from the releases
  to the plugins and their skills. The last row of the settings has four
  columns while the tile stands there, so no place stays empty. Under
  Playground it is the only tile with an illustration, the others keep the
  photos. A candidate leads to its plugin concept or bundle, a published
  plugin to `/plugins/<id>`, a skill to its page as it is now, and a page
  that left the index stands without a link. `ReleaseReview` carries
  `definition` for a candidate with findings too.
- **JT. The skills for bundles** (2026-12-23, unconfirmed). Decision 130.
  The skill for writing stands in `examples/okf-review-skills` and not in a
  bundle of its own: a viewer that shows the bundle gets it with the next
  sync, and writing and checking arrive as one plugin. The folder keeps its
  name, since it is part of every address, the title became "Skills for OKF
  bundles". The two checks against a specification take their findings from
  `npm run check-bundle` or a viewer first. `tests/examples.test.ts`
  compares their checklists with `FINDING_CODES`, so a new code needs its
  row there. A skill without a description, or with one that is cut at 1024
  characters, is a hint and stops no approval, because OKF asks for no
  description.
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
- **HD. Plugin distribution from a shared URL** (proposed). Keep
  authoring in the separate Editor application as requested. The
  Viewer would serve a landing page, an install descriptor and
  approved versioned archives. The single-plugin Codex marketplace,
  release store and publication workflow await review. See
  [the specification](../../plugin-distribution.md).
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
- **IM. The field `url` of MCP** (2026-12-22, unconfirmed). Decision 112.
  Every tool that names a page gives `url`, not only `search` and
  `read_page`, because a model links siblings and entries of the outline
  too. `uri` stays for reading the resource. The address comes from the
  request (`baseAddress()`), as in `/llms.txt`, and from the page
  addresses the application configured (`pageHrefOf()`). `/agents.md` has
  the same rule.
- **JD. Links to a section in MCP** (2026-12-22, unconfirmed). Decision 118.
  Each entry of `sections` in `read_page` has its `url`, because an agent
  often reads the whole page and never builds a link itself. With `section`
  the `url` of the answer leads to that section, and the `url` of an embed
  to the section it takes in. `uri` stays the address of the whole page.
- **JK. How MCP comments on a section** (2026-12-22, unconfirmed). Decision
  123. `comment_on_page` takes an optional `section`, no new tool (decision
  81). It names the section as `read_page` does, by the id or the words of
  its heading, and the comment hangs on the heading (kind `heading`) with
  its words as excerpt, as if a person had clicked it. An unknown section is
  refused with the list of the sections and never falls back to the whole
  page, since the agent would not notice. The `url` of every comment leads
  to its place. A single paragraph, table or image cannot be chosen: its id
  is a hash the renderer makes, which `read_page` does not name.
- **JL. `related` in `read_page`** (2026-12-22, unconfirmed). Decision 124.
  No tool of its own (decision 81): the list is short, and an agent that
  has read a page needs it then. The pages are exactly those of the reading
  page (JC), so the previous and the next page are left out here too; an
  agent finds them under `siblings`. Each has route, title, description
  and `url`. They come with `section` as well. The list is empty without
  the model, and a failure of the ranking never fails the read. The skill
  tells the agent that a program chose them, not the author.
- **JM. `/connect.md`** (2026-12-22, unconfirmed). Decision 125. A page of
  its own (`src/lib/connect-guide.ts`), open and English, because
  `/agents.md` is the reference for working with the viewer. It leads
  through check, questions, key, server, restart, skills and proof. It holds
  two prompts, since a server added now is often ready only in a new
  session: one for the start, one that goes on with step 6. The skills come
  with the server, a plugin only when the user wants one and the reader sees
  one. The commands stand once, as `claudeAdd` and `codexAdd` in
  `@okfmono/okf-mcp/agents`. On `/welcome` the section stands above the one
  about installing, and the button "For AI agents", which opened
  `/agents.md`, became "Connect your AI" and leads to it. `/agents.md` stays
  linked in the role of the agent.
- **JN. A release keeps the directories of its bundles** (2026-12-22,
  unconfirmed). Decision 126. `visibility.json` names a bundle by its
  directory and keeps the level of one that left the library, but a release
  knew only the slug. An approval now stores the directory of every source
  bundle (column `bundles`), and the scope of the reader judges that. So a
  plugin of a visible bundle still outlives its bundle, and a new slug
  changes nothing. A release approved before has no directories: a bundle of
  it that is not in the library counts as hidden from all but the admins.
  The column is added with the next change of the store.
- **JJ. A plugin follows every bundle its files come from** (2026-12-22,
  unconfirmed). Decision 122. A plugin is missing for a reader who may not
  see one of these bundles, from the page, the marketplace, the
  instructions, the descriptor and every download. It is missing whole: the
  archive is what the admin approved, named by its digest, so a second one
  without the hidden part would need an approval of its own. The bundles are
  those of the stored sources of a version, so an earlier version is checked
  by its own sources. MCP serves each skill alone and keeps leaving out only
  the hidden ones (JH), and names the way to the plugins only while the
  reader sees a plugin. Releases approved before need no new approval.
- **JI. The tool `read_skill`** (2026-12-22, unconfirmed). Decision 121,
  which replaces "no tool imitates it" of JH. The server does not guess the
  client by its name or its capabilities: every client gets the extension,
  the resources and the tool, and the answer of the tool without arguments
  names these ways and the plugin. One tool and not three (decision 81). Its
  description names at most 20 skills with 160 characters each, so that a
  model knows when to read one. The instructions of the server and
  `/agents.md` name the ways too. The plugin is named only while the reader
  sees one, with the word to ask the user before installing. Codex 0.179.0
  read the resource and called the tool through its app server; its own list
  of skills did not hold them.
- **JH. Which skills MCP serves** (2026-12-22, unconfirmed). Decision 120.
  Through the Skills extension of MCP (`io.modelcontextprotocol/skills`,
  SEP-2640), which the server declared already for `okf-reading`: a client
  that knows it asks for the skills. For the others see JI. Only the files an admin approved are served, byte for
  byte as in the archive, never the page as it is now: a skill is an
  instruction, so the approval counts here too, and there is no second
  switch. The address is `skill://plugins/<plugin>/<skill>/SKILL.md`. A
  deprecated plugin is left out, since its successor is served. A skill in
  several plugins is served once, from the plugin approved last, because a
  client names a skill by server and name only. A skill is left out while its
  bundle or that of a reference is hidden from the reader, and a request
  without a key gets those a guest may see. With the extension Skills and
  plugins off there are none.
- **JG. The tool `read_image`** (2026-12-22, unconfirmed). Decision 119.
  `read_page` names the images and does not carry them, since an image
  costs a model far more than its link and most answers need none.
  `read_image` takes `bundle` and the `file` that `read_page` names. The
  type comes from the first bytes, not from the ending. An image over
  3.75 MB (5 MB in base64), with a side over 8,000 pixels or without a
  readable header is refused with its link for people, because a model
  refuses it and the conversation of the agent then breaks. An SVG comes
  as its source, since models take no SVG. The answer has no
  `structuredContent`: a client that prefers it would drop the image. An
  image from outside is not listed and never fetched. The server does not
  scale an image down.
