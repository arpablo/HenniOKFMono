# Implementation plan for the OKF Desktop Viewer

Proposed on 2026-12-15 against `ff1c3d2`. Read the
[specification](desktop-viewer.md) first. All boxes below describe future
work. The branch contains documentation only.

## Delivery sequence

Build a narrow vertical prototype, protect the web application with parity
tests, then extract only what both applications use. Keep every phase
reviewable and independently reversible. A desktop build must never become
a prerequisite for running the Web Viewer.

| Phase | Result | Depends on | Initial engineering days |
| --- | --- | --- | --- |
| D00 | Packaged feasibility test | None | 1 to 2 |
| D01 | Shared library operations | D00 | 2 to 4 |
| D02 | Portable reading components | D00 | 3 to 5 |
| D03 | Electron process and storage boundaries | D00, D01 | 2 to 3 |
| D04 | Working local reader | D01, D02, D03 | 3 to 5 |
| D05 | Search, findings and preview acceptance | D04 | 2 to 4 |
| D06 | Personal library and recovery | D05 | 2 to 4 |
| D07 | Desktop workflows and reading parity | D05, D06 | 2 to 3 |
| D08a | Local offline plugin export | D07 | 1 to 2 |
| D09 | Installer and platform qualification | D07, D08a | 3 to 6 |
| D08b | Optional stdio reader and client integration trial | D08a | 2 to 3 |
| D10 | Optional models and further integrations | Relevant preceding feature | Estimate after trial |

For one developer the first preview sums to 13 to 23 days. The desktop
release sums to 21 to 38 days including one target platform. Adding the
D08b trial gives the original 23 to 41 day range. These are planning
estimates. Recalculate after D00 and D05. Additional operating systems,
certificate procurement, external review, production client integrations,
models and automatic updates need separate estimates. D09 runs again for
each optional feature shipped.

## D00. Prove the packaged path

- [ ] Record the base commit, supported Node version, npm lock file, web
  checks and current package graph. Pick an available development platform
  for the trial. Record it separately from the supported release targets.
- [ ] Create `apps/desktop-viewer` in the npm workspace. Pin compatible
  Electron, React, Vite, TypeScript, test and packaging tools. Record the
  chosen versions and primary documentation in `test-support/desktop/d00.md`.
- [ ] Build a sandboxed window with one native folder picker. Read
  [fina-s1](examples/fina-s1), build a temporary index and display one
  real search result through a typed preload call.
- [ ] Rebuild or select a compatible `better-sqlite3` binary for Electron
  in an isolated staging directory. Keep ordinary Node tests working.
  Check native module and font locations inside the installed artifact.
- [ ] Launch the packaged app outside the checkout with network disabled.
  Measure startup to first usable page, clean and warm indexing, first
  query, memory, disk and package size. Repeat three times and record
  hardware, dataset and range. Set numerical budgets for D05 and D09.

**Exit.** The installed app works without npm, a development server or a
system Node installation. The same checkout still passes the web checks.
If native loading fails, resolve packaging before moving shared code.
Remove the trial UI when the real shell is ready.

## D01. Extract library operations

- [ ] Characterize the existing library parser, flat and nested folders,
  source ordering, title changes, unavailable sources and invalid seeds.
  Use [library.json](examples/library.json) and temporary copies.
- [ ] Extract the pure parts of `library-file.ts`, `folders.ts`, `store.ts`
  and refresh decisions from `library.ts` into `packages/okf-library`.
  Pass configuration, source resolver, address builders and callbacks in.
- [ ] Preserve web-specific restrictions on directory and ZIP administration,
  environment seeding, comment adoption and semantic scheduling. Implement
  a desktop adapter for user-selected paths and managed storage.
- [ ] Test duplicate locations, relative covers, folder-only changes,
  malformed JSON, stale Git state and a failed index build.

**Exit.** Existing web fixtures keep their source order, URLs, findings,
folder membership and refresh behavior. The shared package imports neither
Next.js nor Electron. Revert the web adapter independently if parity fails.

## D02. Separate reading views from Next.js

- [ ] Inventory direct and transitive imports of Next.js, Node and server
  components from renderer entry points. Start with one reading page.
- [ ] Define small interfaces for links, current location, history,
  deferred views and media. Move filesystem access and hashing behind
  application adapters. Keep existing web exports working.
- [ ] Render the same page, image, anchor, translation and missing link
  through both adapters. Compare visible meaning, keyboard behavior and
  accessible names. Keep shared labels in English and German.
- [ ] Add a build check against privileged imports in the renderer.
  Confirm the web production build and browser navigation still work.

**Exit.** A Vite renderer shows a real OKF page with local fonts and styles
without Next.js, Node polyfills or network access. A direct web link to
the same page still works. D02 can proceed alongside D01.

## D03. Establish the desktop boundary

- [ ] Introduce main, preload, renderer and library worker entries. Implement
  DV06 request schemas, sender checks, origin policy, job cancellation,
  error mapping, content policy and a single application instance.
- [ ] Bind each library worker to one index configuration. Create the DV07
  data tree, writer lock, versioned schema and generation publication.
  Keep all synchronous SQLite work outside the rendering and window loops.
- [ ] Use selection IDs, revision checks and scoped media handles. Deny
  writes under source roots, including exports through aliases. Implement
  private staging, bounded ZIP extraction and failure cleanup.
- [ ] Test malformed IPC, reused selection IDs, foreign frames, unexpected
  navigation, path escapes, stale replies, crash recovery and disk full.

**Exit.** The renderer can open an approved page and cannot request an
arbitrary file or command. Killing a refresh preserves the last usable
generation. Switching worker ownership cannot expose the previous library.

## D04. Deliver the reading journey

- [ ] Implement DV01 and the local parts of DV02. Support first launch,
  folder and ZIP previews, multi-bundle folders, recent library, native
  cancellation, settings, source removal, relocation and manual refresh.
- [ ] Add the library overview, folder navigation, reader, breadcrumbs,
  outline, images, translations, trust and lifecycle. Handle empty sources,
  missing media, unresolved targets and unavailable drives explicitly.
- [ ] Restore last page, scope, scroll and focus. Test Cmd or Ctrl shortcuts,
  English and German and a profile with no accounts database.
- [ ] Capture source manifests before and after the entire journey. Include
  hidden files and verify that no application data appeared in the source.

**Exit.** A new user opens a folder, follows a link, adds a ZIP, removes it
and reopens the original page offline. All original files remain identical.

## D05. Qualify the first preview

- [ ] Implement scoped full-text search, result excerpts, navigation back
  to results, counts and findings. Keep a usable page visible when
  validation reports problems. Verify a missing index page separately.
- [ ] Compare web and desktop results against the same frozen sources.
  Include accented text, German, no hits and a changed page after refresh.
- [ ] Exercise the packaged app in a clean OS profile with outbound access
  blocked and connection attempts recorded. Measure again against D00.
- [ ] Publish internal test instructions, known limitations and the revised
  remaining estimate in `test-support/desktop/d05.md`.

**Exit.** Cases T01 through T06 pass in the packaged preview. No account,
Editor, Docker, provider token or remote service is needed. Stop here for
a usable reading preview if later milestones are deferred.

## D06. Preserve personal data

- [ ] Add multiple libraries, persistent source identities, scoped settings,
  local styles, extension switches, favorites, reading list and note storage.
  Use the DV04 rules for missing or ambiguous targets.
- [ ] Implement consistent snapshot export, checksum validation, restore
  into a separate library, source reauthorization and migration recovery.
  Explicitly list excluded files before saving a backup.
- [ ] Test two libraries with identical routes and different notes. Simulate
  a renamed heading, removed source, duplicate concept ID, partial backup,
  full disk and an unsupported future schema.

**Exit.** T07 and T08 pass. Rebuilding the index loses no private data.
Restoring into a fresh profile works without secret or grant transfer.

## D07. Complete the offline desktop experience

- [ ] Support watched folders, atomic editor saves, ZIP replacement,
  resume, rapid event bursts and a manual fallback. Record the debounce
  interval and maximum refresh latency against the D00 dataset.
- [ ] Add library import, public HTTPS Git refresh, managed copies, explicit
  host approval, stale status and recovery without installed Git. Use a
  local repository for repeatable tests and a controlled HTTPS fixture
  for the release check.
- [ ] Add drag and drop, recent items, OS open events and reveal in folder.
  Exercise the optional Editor handoff with a test application that records
  the selected file. The Viewer must run when that application is absent.
- [ ] Complete graph, tags, types, filters, maps, hazards, embeds, reading
  mode, theme settings and accessibility checks. Verify that changing
  extensions invalidates affected views and indexes.

**Exit.** T09 and T10 pass. No editor control writes a bundle. Disconnecting
the network preserves local reading and the last usable Git copy.

## D08a. Export reviewed local artifacts

- [ ] Separate offline archive construction from public origin and marketplace
  assumptions in the current exporter. Preserve existing HTTP fixtures.
- [ ] Preview the exact files, cross-bundle references, warnings and digest.
  Verify the destination and digest again when writing. Block missing
  references, denied sources and unsupported live dependencies.
- [ ] Test [okf-review-skills](examples/okf-review-skills), duplicate names,
  changed references, cancelled writes and attempts to save under a source.
  Compare two exports from identical input byte for byte.

**Exit.** T11 passes. Export needs no public URL, server identity or client.
The Web Viewer still enforces its approval and version blocking rules.

## D09. Package, qualify and distribute

- [ ] Choose OS, architecture, minimum version, signing method, installer
  format and update policy. Test each advertised target on its native OS.
  Consider Windows installers, signed and notarized macOS builds and a
  Linux package separately. Record unsupported combinations.
- [ ] Build on clean runners with isolated native modules. Include renderer
  assets, translations, fonts, notices and dependency licenses. Keep signing
  credentials out of untrusted builds. Produce artifact hashes.
- [ ] Run T01 through T12 on installed builds. Verify fresh install, upgrade,
  interrupted migration, uninstall preserving data and explicit local data
  removal. Never remove originals. Check rollback using a compatible backup.
- [ ] Document desktop installation, offline limits, backup and recovery in
  the manuals. Update the package graph, knowledge, inventory and status.
  Record known defects, measurements and the exact tested artifacts.

**Exit.** Only tested targets enter the release matrix. Hold distribution
for source writes, data loss, unintended network traffic, permission leaks,
failed integrity checks or unverified production signing. Keep manual
installation available until a signed update channel is qualified.

## D08b and D10. Optional follow-up

- [ ] **D08b.** Build a separately launchable read-only stdio helper using
  DV09. Verify T13 with the window open and closed. Revoke a grant while
  the helper runs. Keep the tool surface restricted to search and page read.
- [ ] **D08b.** Trial one local marketplace per client in disposable profiles.
  Follow the [client matrix](test-support/plugins/clients.md). Record client
  version, supported commands, actual invocation and rollback separately.
  Keep manual export for unsupported versions.
- [ ] **D10.** Estimate production install, upgrade, removal and URL import
  after the trials. Test blocked versions, stale metadata and conflicted
  ownership. Never infer server approval from cached bytes.
- [ ] **D10.** Evaluate local models per target with measured resource use.
  Verify T14. Add private Git only after testing OS credential storage and
  cancellation. Assess PDF, tabs, multi-window, highlights and signed
  updates as independent increments.

**Exit.** Each enabled integration has its own recorded evidence, off switch
and regression run through D09. A CLI listing alone does not prove that a
model invoked a skill.

## Acceptance matrix

Use disposable profiles and copied fixtures. Keep snapshots of paths and
hashes, sanitized event logs, screenshots for visible behavior and test
results with commit, operating system, architecture and build type.
The identifiers below refer to sections of the specification.

| Case | Requirement | Exercise and observable result |
| --- | --- | --- |
| T01 | DV01 | First launch offline, cancel, open folder, restart. No credentials, port, outbound attempt or unexpected files. |
| T02 | DV02 | Add ZIP, reorder folders, detach and retry with missing drive. Originals and hashes match. |
| T03 | DV03 | Compare [combined SCP](examples/fina-scp-combined) across apps. Language links, scopes, hits and trust agree. |
| T04 | DV03 | Open [faulty OKF](examples/faulty-okf) and [missing index](examples/faulty-okf-no-index). Show findings and accessible content without a crash. |
| T05 | DV06 | Attempt unapproved media, links, archive escapes and stale IPC calls. No outside read, execution or write. |
| T06 | DV05, DV07 | Interrupt rebuild and retry. Last usable generation survives. Stale results are identified. |
| T07 | DV04 | Move or remove a note target, then reindex. Preserve text and request relinking on ambiguity. |
| T08 | DV05, DV07 | Restore a backup, then try a damaged copy. Keep old data, isolate libraries and reject late search results from the previous worker. |
| T09 | DV02, DV05 | Refresh Git, disconnect, save local changes rapidly and resume. Show stale status and eventually display the final save. |
| T10 | DV03 | Navigate by keyboard in both languages, zoom to 200 percent, exercise graph and extension switches. No inaccessible essential control. |
| T11 | DV08 | Export and inspect all files. No personal data, keys, fabricated endpoint or automatic install. Changed bytes require review. |
| T12 | DV07 | Upgrade and uninstall outside the checkout. Preserve user data and source contents. Verify native binaries load on reinstall. |
| T13 | DV09 | Query permitted and denied scopes, then revoke. No restricted text, titles, counts or private paths in results or errors. |
| T14 | DV09 | Cancel model download, corrupt cached files and disable inference. Full-text search remains usable. |

## Checks and reporting

Run existing `npm run check` after shared changes and `npm run test:e2e`
for web behavior. Add proposed commands `desktop:dev`, `desktop:test`,
`desktop:package` and `desktop:smoke` during D00 and D03. They do not
exist yet. Separate unit tests, Electron integration tests and installed
artifact checks in CI. Keep fixtures and logs free of credentials.

At each milestone record completed cases, failures, skipped targets,
measurements and remaining decisions. Preserve the previous working build
and data snapshot before testing schema changes. If a capability fails
qualification, leave it disabled and document the limitation.
