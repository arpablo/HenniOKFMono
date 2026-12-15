# OKF Desktop Viewer

Proposed product and technical specification, 2026-12-15. Based on
`docs/plugin-distribution` at `ff1c3d2`. See the
[implementation plan](desktop-viewer-plan.md) for milestones and tests.
No desktop application ships with this proposal.

## 1. Product and ownership

A person opens an OKF directory or ZIP on their computer, finds a page
and follows its links without setting up a server. They can close the app,
disconnect from the network and continue reading local content. Later they
can add further sources, organize them in folders and keep personal notes.

The signed-in operating system user owns the local library and has the
administrative powers of the Web Viewer for all applicable settings.
There is no sign-in screen, setup token, synthetic admin account or request
for operating system elevation. Anyone using the same unlocked OS profile
can read its libraries. Separate libraries help organization. They do
not provide security isolation against other processes of the same user.

The user specified Electron, local administration and a separate Editor.
The architecture, scope by milestone and defaults below are proposals.
The Web Viewer continues to operate independently with its existing
accounts, publication rules, URLs and deployment.

| Operation | Desktop Viewer | Web Viewer | Future Editor |
| --- | --- | --- | --- |
| Read, search and validate | Local | Hosted | May reuse shared components |
| Change a library or its appearance | Owner | Existing admin policies | Independent settings |
| Write Markdown, front matter or assets | Never | Never | Owns authoring |
| Create skills and choose their references | Never | Never | Owns authoring |
| Keep private notes | Separate local data | Existing account features | Outside this contract |
| Export existing skills | Local files | Existing download routes | Outside this contract |
| Approve and publish a public version | No | Existing release workflow | Hands over source material |
| Give agents access | Optional local read grants | Existing authenticated MCP | Outside this contract |

The interchange format is a bundle. No shared writable database, running
Editor, private editor protocol or source rewrite is required. An optional
**Open in Editor** action hands an explicitly selected local file to a
user-configured application. Hide it for managed Git and ZIP copies.
A save in another application enters the normal refresh process.

## 2. Scope and release boundaries

| Area | First usable preview | Offline desktop release | Optional follow-up |
| --- | --- | --- | --- |
| Sources | One library, directories, ZIP, manual refresh | Multiple libraries, file watching, library import, public Git over HTTPS | Private Git with secure credentials |
| Reading | Pages, outline, links, local images, findings, trust, lifecycle, full text | Graph, tags, types, filters, maps, hazards, embeds, reading mode | Tabs, multiple windows, PDF |
| Administration | Add, locate and remove sources, folders, language | Styles, fonts, extensions, backup, restore | Import compatible custom styles |
| Personal data | Remember library and last page | Favorites, reading list, notes and section anchors | Highlights, ratings, reminders |
| Desktop | Native open dialog and keyboard commands | Drop, recent files, OS open events, reveal in folder | Opt-in file associations |
| AI and plugins | No dependency | Inspect skills and export offline plugins | Local MCP, semantic search, client installation |
| Distribution | Packaged internal build on one platform | Verified installer for each declared platform | Signed automatic updates |

The preview ends at D05. The offline release requires D06, D07, D08a
and D09. Optional work must remain removable from the build. A disabled
feature must not trigger a model download, Git fetch or client discovery.

Remove the following surfaces from the desktop navigation and runtime.

* Accounts, registration, password recovery, sessions, passkeys, invitations,
  user lists, agent accounts, web API keys, guest permissions and roles.
* Public comments, replies, moderation, notifications to other users and
  shared ratings. A personal note never appears in another person's export.
* Public catalogs, release approval, blocking, retention, hosted descriptors,
  migration of server downloads and server administration.
* Domain, proxy, TLS, Docker, mail and VPS setup. The desktop app needs
  no listening HTTP port for its own interface or for local MCP.

## 3. User journeys

### DV01. Start and open

On first launch show **Open folder**, **Open ZIP** and **Create library**.
Opening a source creates a default local library if needed. Show the
chosen location and discovered bundles before remembering the source.
A folder with one bundle opens its start page. A collection opens an
overview. An empty folder offers refresh and another choice. Cancellation
leaves the previous view intact. There is no network request on this path.

Subsequent launches restore the last accessible library and page. If the
page moved, show the library and a recovery message. If the drive is
missing, offer **Locate**, **Retry** and **Open another library**.
A recent entry can be forgotten without deleting files. A second launch
passes the open request to the existing instance. Apply the same checks
to command line arguments, drag and drop, file associations and dialogs.
Opening a ZIP never installs a plugin or runs a command.

### DV02. Manage sources and folders

Library settings expose title, folders, order, source type, last successful
refresh, current error and the number of bundles and findings. Folder
membership is a library property. Moving a card never moves the source.
Detect duplicate canonical locations within a library. A rename preserves
the source identity. **Remove** previews the affected bundles and notes,
then detaches the source and revokes its grants. Preserve personal records
as unresolved and offer explicit cleanup. Never delete the original.

Import a copy of the existing [library format](examples/library.json).
Resolve relative paths against the selected file. Show every external
directory, cover image, ZIP and remote host before requesting access.
Skip unapproved locations and report them. Never import credentials,
server accounts or grants. Changes to the seed do not overwrite local edits.
Reject conflicting library configuration changes without losing the last
valid configuration. Treat invalid OKF content separately as findings.

Fetch Git only on explicit add or refresh. Show host, ref, last verified
commit and timestamp. Use a managed checkout. No push, hooks from content,
recursive submodules or automatic credential prompts. A missing Git binary
disables this action with a remedy. A failed fetch keeps the last usable
copy and marks it stale. Local folders remain references to live files.
The app cannot promise their contents when the disk is unavailable.

### DV03. Read and explore

Keep the Web Viewer's page identity, breadcrumbs, language variants,
heading anchors, backlinks, trust, lifecycle, revision and finding details.
Include the scope in search and restore it on Back. Resolve links only in
the active library. Missing targets show the unresolved address and a
return action. Show useful pages of malformed bundles with their findings.
An unsafe archive or inaccessible file is a source error.

Provide **Library**, **Search**, **Explore**, **Favorites** and **Settings**
as the primary destinations when available. Put validation and source status
on the bundle overview. Keep account controls out of the header.
Use English and German throughout, including menus, errors and dialogs.
Support keyboard-only opening, search, result selection, history and refresh.
Use Cmd on macOS and Ctrl elsewhere for O and K. Restore focus after
dialogs. Test large text, high contrast, reduced motion and screen readers.

Full text works from the local SQLite index. Filters, graph edges, tag
counts and embeds must agree with the selected library and active index.
Apply the existing extension switches to rendering and discovery. When
an extension is off, preserve access to the underlying readable page.
Use bundled fonts. Block remote images and other automatic external loads.
Offer to open external HTTPS links in the system browser after showing
the destination. Never navigate the application window to a remote page.

### DV04. Keep personal information

A favorite toggles a page. A reading list holds ordered page references
and completion state. A private note contains plain text, timestamps and
a target page with an optional heading anchor. Editing a note only changes
the personal store. No note goes into Markdown, the shared search index,
plugin archives, MCP responses, diagnostics or PDFs by default.

Use a library UUID and persistent source UUID. Within a source use a stable
bundle key and a unique concept identity with language where available.
Otherwise retain the relative bundle location and page route. Keep the
original address and last known title. Never use a display slug or title
alone to reassign a note. On ambiguous moves, missing headings or identity
collisions keep the text and offer manual relinking. Reindexing, renaming
a library and rearranging folders must preserve personal records.

### DV05. Refresh and recover

Coalesce file events, including temporary files and atomic saves. Recheck
on resume and provide manual refresh when watching fails. Keep navigation
responsive and show progress. Queue one further scan if changes arrive
during a build. Cancel superseded work when switching libraries.

Build a new index generation outside the live one. Validate it and publish
a small generation pointer atomically. Retain the previous generation
until readers release it. On failure keep the previous usable index,
report stale results and permit retry. Recheck file existence and freshness
when opening a result. An index alone cannot recover a deleted page.
A removed source must disappear from reads immediately, even while the
previous generation is still on disk.

Back up library configuration, identity mapping, local styles and personal
data using a consistent SQLite snapshot. Include a format version, checksums
and a list of referenced originals. Explain that originals, fetched copies,
secrets, live grants, models and rebuildable indexes are excluded. Warn that
notes and local paths are sensitive. Restore into a new library with a new
ID, remap personal references, request source access again and rebuild.
A failed restore leaves the existing library intact. Back up before schema
upgrades. A newer unsupported schema opens a recovery screen without writes.

## 4. Architecture and reuse

Build a separate npm workspace at `apps/desktop-viewer`. Use Electron
with React, TypeScript, Vite and Tailwind. Ship a local renderer bundle.
Keep Next.js and its server actions in the Web Viewer. Do not start a
local copy of the website with authentication disabled.

```text
Sandboxed renderer     React views, navigation, keyboard, themes
       |
Typed preload          Named requests, bounded events
       |
Electron main          Window identity, dialogs, grants, lifecycle
       |
Library worker         Sources, OKF, index, search, personal SQLite
       |
Optional workers       Embeddings, export

Separate stdio process     Read grants -> published index -> checked page
```

| Current code | Proposed boundary |
| --- | --- |
| [Library orchestration](apps/bundle-viewer/src/lib/library.ts), [store](apps/bundle-viewer/src/lib/store.ts), [folders](apps/bundle-viewer/src/lib/folders.ts) | Extract reusable parsing, folder operations and refresh decisions into `packages/okf-library`. Inject source access, paths, clock and callbacks. Keep server policies, seed environment, comments and scheduling in the web adapter. |
| [Index configuration](packages/okf-index/src/config.ts) | Configuration lives on `globalThis`. Bind each worker to one library for its lifetime. Never switch global roots under an active request. |
| [Sources](packages/okf-sources/src), [OKF](packages/okf/src), [SCP](packages/okf-scp/src) | Keep readers and validation in the worker. Apply desktop path permissions before handing over inputs. |
| [Views](packages/okf-react/src), [styles](packages/okf-styles/src) | Separate presentation from Next links, navigation, lazy loading and Node hashing. Inject navigation and media references. Share labels, design tokens and safe UI components. |
| [Reading list](apps/bundle-viewer/src/lib/reading-list.ts) | Current ownership depends on sessions and the accounts database. Define local storage behind a separate interface. Never copy account tables. |
| [Plugins](packages/okf-plugins/src), [MCP](packages/okf-mcp/src), [embeddings](packages/okf-embeddings/src) | Reuse discovery, archive generation, read operations and ranking behind explicit local adapters. Keep public routes and account middleware in the web application. |

Keep Electron-specific code in the app until a second consumer needs it.
Extract `packages/okf-desktop` only for demonstrated shared operations.
Shared lower layers must import neither application. Preserve compatibility
with the existing web routes, library format and release bytes.

### DV06. Process and capability contract

Use context isolation, renderer sandboxing, a restrictive content security
policy and disabled Node integration. Serve only packaged UI and checked
media via dedicated application origins. Deny arbitrary navigation, new
windows, browser permissions, downloads and webviews. Do not expose
Electron, raw IPC, SQL, shell commands or unrestricted file paths.
Treat Markdown, images, style imports and plugin text as untrusted input.
Sanitize rendered content. Block active media and executable URL schemes.

Main associates each window with a library and an epoch. Validate the top
frame, sender, origin, argument schema, size and active epoch on every call.
Resolve opaque references in the privileged process. Discard stale replies
and stop event subscriptions when the window closes or changes library.

| Proposed operation | Request | Result and checks |
| --- | --- | --- |
| `sources.choose` | Allowed source kind | Native dialog, expiring selection ID and preview |
| `sources.attach` | Selection ID, expected library revision | Recheck origin and location, consume once, return source ID |
| `sources.detach` | Source ID, expected revision | Confirm in trusted UI, revoke grants and invalidate reads |
| `library.refresh` | Current library handle | Job ID, bounded progress events and final generation |
| `pages.read` | Bundle ID, route, generation | Checked view data, findings and scoped media handles |
| `search.query` | Text, scope, filters, cursor | Bounded page of hits with generation and continuation |
| `notes.save` | Target, text, expected revision | Saved revision or conflict, preserve unsaved input |
| `export.save` | Reviewed artifact ID and digest | Native save dialog and verified bytes, never overwrite a source |

Use typed outcomes such as `cancelled`, `stale`, `denied`, `unavailable`,
`conflict` and `invalid`. Include a user action for recoverable failures.
Never send raw stack traces, credentials or file contents in diagnostics.

Canonicalize roots, resolve links and recheck containment at the point of
use for media, covers, references and source reads. Refuse escapes through
symlinks, junctions, traversal, absolute paths and ambiguous archive names.
Bound archive count, size and expansion. Extract into private staging.
Validate write destinations too. Keep managed storage and export targets
outside all source trees. Never follow a bundle instruction to launch a
program. Enforce these rules even for the local administrator.

### DV07. Storage and concurrency

Use the OS application data directory for this user. Keep data separate
from the installed application and from Web Viewer deployments.

```text
settings.json                         locale, recent library IDs, window state
libraries/<uuid>/library.json         source and folder configuration
libraries/<uuid>/personal.sqlite      identity mapping, notes, favorites, list
libraries/<uuid>/sources/             managed ZIP and Git copies
libraries/<uuid>/indexes/<generation> immutable published search indexes
libraries/<uuid>/current.json         active generation and source revision
libraries/<uuid>/grants.json          optional local agent permissions
models/                               optional verified local models
```

Use one writer per library with OS locking and transactional personal
writes. Write configuration via a temporary sibling and atomic replacement.
Check available space before staging large copies. Recover incomplete jobs
on startup. Keep generation leases across processes including MCP. Test
replacement and cleanup on Windows with open file handles. Treat corrupt
or unreadable grants as denied. Persist credentials only through a verified
OS secret store. If unavailable, offer session-only use or cancel.
No telemetry by default. Local diagnostic export requires review.

## 5. Optional integrations

### DV08. Local plugin export and installation

With the skills extension enabled, show the complete skill and reference
list including dependencies from other bundles. Require access to each
source. Preview filenames, warnings, version, destination and SHA-256.
Validate the exact archive before saving. Incomplete references block
export with a finding. Recheck the digest on save. A changed candidate
needs a fresh review. Label the artifact as a personal local export.

The initial exporter supports offline skills only. Explain any declared
`x-okf-mcp` dependency and keep hybrid export disabled until there is a
real approved endpoint or a separately tested local contract. Never
invent a public URL, convert a required skill to offline or include keys.
Keep the [web distribution contract](plugin-distribution.md) unchanged.

For later client support, test Claude Code and Codex independently in
disposable profiles. Show the client, version, scope and exact changes.
Ask before installation, update, rollback or removal. Use a selected
executable with fixed arguments and no shell interpolation. Prefer a
verified local marketplace and retain the prior version. Track only
artifacts installed by this app. Refuse conflicting ownership. If native
support is unverified, offer manual export.

A local export has no public approval or revocation status. For a future
URL import, verify identity, version, origin, digest and current availability
before installing. Never use a cached archive to bypass a blocked or missing
release. Offline copies cannot prove current server approval. A server block
cannot erase files previously copied to another computer.

### DV09. Local MCP and semantic search

Local MCP starts disabled. A user selects one library, explicit bundles and
read operations. Show the client configuration before saving. Use a dedicated
stdio entry point that can run with the GUI closed. No background listener
or account database. Diagnostics go to stderr. Restrict stdout to protocol
messages. The process reads the last published generation and cannot change
sources, create notes, write comments or invoke administrative tools.

Check the grant and source revision on each request and before returning
data. Apply scope before search, counts, links, suggestions and embedded
content. Deny unknown, removed and revoked targets even in a long-lived
session. Never disclose private paths, notes or tokens. Return stable
citations, freshness and a warning for changed files. With no valid index
ask the user to open the Viewer and refresh. Explain that a client may send
retrieved text to a remote model. Grants constrain the helper, not arbitrary
software running with the same OS privileges.

Semantic search is opt-in. Show model source, license, download size and
estimated resources before fetching. Verify pinned files. Key vectors by
model revision, preprocessing and content identity. Invalidate removed
sources. Run encoding off the UI thread with cancel and cleanup. Full text
remains usable offline, on insufficient memory and after model failure.
No model download or cloud inference is required to read a bundle.

## 6. Release criteria and decisions

A release must pass the scenario matrix in the plan on each advertised
platform. Record exact OS, architecture, Electron and native dependency
versions. Report measured launch, indexing and search times, peak memory,
disk use and installer size. Set budgets from D00 measurements before
promising performance. A development server run cannot establish packaged
compatibility.

The owner model, read-only sources and separate Editor are fixed. Choose
the first OS and architectures, signing identity, distribution channel and
support period before external distribution. Confirm whether private Git,
agent integration or semantic search warrants moving into the first release
after measuring packaging and resource costs. These decisions do not block
the local reading prototype.
