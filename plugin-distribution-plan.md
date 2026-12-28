# Implementation plan for Viewer plugin distribution

[Specification](plugin-distribution.md) · Proposed work on top of `97d7eea`. PL00 implemented. PL01 in progress. PL02 provides an internal review API. PL03 through PL07 are built. Decisions 1–5 approved on 2026-12-15. Decision 87 of the same day removed the export without approval, the switch `OKF_PLUGIN_RELEASES` and the migration, so the notes below on trials, live mode and migration describe steps that no longer exist.

Revised on 2026-12-15 together with the specification. What changed: a small step PL00 that can ship at once, PL01 reduced to what only a real client can answer, restricted releases moved out until the Viewer can restrict a bundle, and each step names the decision it applies.

## Delivery sequence

The first usable milestone is one approved public plugin installed from a shared Viewer link in each supported client. Keep the Editor in a separate application. Use the example `okf-review-skills` and disposable libraries for development. Do not publish production bundles during tests.

| PR | Deliverable | Depends on | Decision applied | Engineering days |
| --- | --- | --- | --- | ---: |
| PL00 | Safe instructions and a fixed origin | nothing | none | 0.5–1 |
| PL01 | Client evidence | PL00 | none | 1–2 |
| PL02 | Stable identities and complete exports | PL01 | 2 | 2–3 |
| PL03 | Release storage and publication | PL02 | 1, 3, 4 | 3–5 |
| PL04 | Single-plugin endpoints and legacy routing | PL03 | none | 2–4 |
| PL05 | Landing page and client acceptance | PL04 | 5 | 2–4 |
| PL06 | Migration and operation | PL05 | none | 2–3 |
| PL07 | Optional MCP integration | PL06 | none | 2–4 |

The numbers of the decisions are those of section 9 of the specification. Allow 10–19 engineering days through PL05 for one developer, without the time to get client environments, reviews and the Editor. Estimate again after PL01. Ship the new flow behind a switch of its own below the existing switch of the extension `skills`.

## PL00. Remove what can hurt today

Independent of everything else, and worth doing even if the rest waits.

- [x] Replace `rm -rf` in `codexCommands()` of `packages/okf-plugins/src/export.ts` by unpacking into a new directory named by the digest or the version. Check the same instructions in `install.md`, the page `/plugins`, the examples and the manuals.
- [x] Start every address of `marketplace.json`, `install.md` and the page with the configured `OKF_URL` in place of the headers of the request. Allow a missing origin only for local development and tests. An explicit loopback origin supports local previews.
- [x] Add a test that no generated instruction contains a recursive delete.

**Accept** when a second run of the instructions leaves the files of the first in place, and a request with a forged `x-forwarded-host` gets the configured address in every answer.

## PL01. Confirm what each client accepts

The documentation is read and recorded in section 8 of the specification. This step answers only what a real client can. See the [client matrix](test-support/plugins/clients.md).

- [ ] Record the versions of the CLI and the desktop app, the operating system and the commands actually run in a compatibility matrix. Keep registration, installation, activation, update and removal apart.
- [ ] Claude Code: add a public HTTPS `marketplace.json` with one `archive` entry and its `sha256`. Install, then change the bytes with and without a change of the version, and record when the client takes the new copy. Record what a wrong digest, a `renames` entry and a removed entry do.
- [ ] Codex: register a local marketplace with exactly one entry, install from the plugin browser and confirm the skill in a new session. Register a second directory under the same marketplace name and record the result. Record how an update reaches the client.
- [x] Run `claude plugin validate` on the files the export writes today and record its findings.

**Accept** when the matrix answers each open point of section 8, or records the client as unsupported and suppresses its automatic action.

## PL02. Validate a frozen candidate

The [review API](packages/okf-plugins/src/releases.ts) prepares both archives in memory. The [client checks](test-support/plugins/clients.md) cover unpacked local releases. Keep the existing endpoints on the live exporter until the remaining PL01 checks, approval store and migration are ready.

- [x] Extend `packages/okf-plugins` with a typed validation report and a builder of a single-plugin marketplace. Keep the bundles read-only and existing inputs valid.
- [ ] Agree on optional id and version fields with the future Editor. Reconcile previously suffixed names with the migration inventory before publication.
- [x] Give each plugin an id that does not depend on the order of the library. Report a collision as a finding in place of the suffix. Reserve the file names of the routes and the reserved names of Claude Code.
- [x] Resolve the dependencies across bundles once per snapshot. Fail an incomplete export with a finding that names the page. Check the fingerprints of the sources again before the output is committed.
- [x] Write the version into `.claude-plugin/plugin.json` and into no entry of the marketplace.
- [x] Add fixtures for a missing source, a moved page, a dangling reference, duplicate slugs, reserved names, language variants and a reordered library. Validate the manifests with `claude plugin validate` where the tool is installed, outside the deterministic tests.

**Accept** when the same snapshot gives the same bytes, a change of a reference alone changes the fingerprint, ids survive a new order and an incomplete candidate never reaches a catalog. Unpack the Codex fixture with an independent reader and find exactly one plugin with all its files.

## PL03. Approve and store immutable releases

- [x] Add persistence owned by the Viewer for the id, the version, the fingerprints of the sources, the ids of the dependencies, the hashes and lengths of the archives, the state, the pointer to the current version, the frozen name of the marketplace, the map of renames and the audit history. Enforce one record per id and version and updates by compare-and-swap. Keep the exporter free of accounts and database writes.
- [x] Verify both archives and commit them with the pointer in the destination SQLite database. Let SQLite recover interrupted writes through its rollback journal. Never overwrite a version.
- [x] Add review, approval, deprecation, withdrawal and rollback for admins only. Check the session and the origin of the request on every change. Reject a release beyond the size limit of the store.
- [x] Write `renames` into `marketplace.json`, with `null` for a withdrawn plugin, and `forceRemoveDeletedPlugins` when the admin has set it.

**Accept** when two approvals at once cannot change an approved version, an interrupted write keeps the earlier download, and a withdrawn plugin is gone from the marketplace and answers 404 at every address. A user who is no admin cannot change a state.

## PL04. Serve one release consistently

- [x] Implement the table of routes in `packages/okf-next` and the App Router of the Viewer. Use one resolver for HTML, JSON, Markdown, the redirect and the downloads. Redirect only to a published release under `OKF_URL`.
- [x] Keep the old file addresses through a rewrite in `apps/bundle-viewer/src/proxy.ts`, whose matcher has to take in `plugins/`. Cover the collision of `marketplace.zip`, malformed ids and direct requests to the internal handler.
- [x] Serve stored bytes and their ETags. Answer no conditional request for a release that is not published. Test the extension switched off and a store that cannot be read.

**Accept** when a production build of Next.js serves every old and new address without a conflict of routes. Compare the fields of the descriptor with the real lengths, hashes and identities of the ZIPs. Simulate an update between discovery and download. The pinned address still gives the original bytes.

## PL05. Deliver the shared link

- [x] Add the landing page in both languages with the copy of the link, the inventory of the files, the instructions per client, the label for the whole marketplace and failure states that a screen reader announces. Keep registration and installation apart. Keep authoring out of the Viewer.
- [x] Test the keyboard, narrow screens, a clipboard that is not available and a client without support. Render the descriptions of skills as untrusted text.
- [x] Start with only the landing address on two disposable client profiles. Follow the published instructions, inspect the installed skill, update it, go back to the earlier version and remove it. Check that no other plugin was installed. Repeat with a corrupt download and with an existing destination.

**Accept** when the matrix records success or an explicit manual fallback for each path. Claim the milestone of two clients only after both installations succeed. Publish the results without private details, with the versions of the clients and the failures seen.

## PL06. Migrate and operate

- Dropped with decision 87: listing and importing the public exports of before. Every plugin is approved one by one.
- [x] Check that a filtered page cannot pass for a filtered download. Check every old address after the switch, with and without a conditional request.
- [x] Measure the time of a cold export, the 95th percentile of a warm download and of a reading page, the peak memory and the growth on disk, with one download and with several. Confirm that a warm request rebuilds no archive. Try a full disk, a removed source, a restore from the backup and a cleared cache.
- [x] Document retention, logs, recovery for the operator and the way back on a client. For bad content set the pointer to the last good release. For a failure of the store stop publication on old and new addresses before the state is restored. Never fall back to the automatic export without approval.

**Accept** with a successful restore and measured headroom. Check that distribution switched off leaves reading as it was.

## PL07. Optional hybrid retrieval

- [x] Declare which skills need a live MCP connection. Show the endpoint, what is transferred and what is missing offline before installation. Keep authentication in the client.
- [ ] Run the same skill with an allowed agent, a revoked agent and no connection. Keep citations of current sources apart from the bundled references.

**Accept** when installation alone grants no retrieval, a revoked agent gets no protected passage and the offline instructions name the live data they lack.

## Later: restricted releases

Not planned. The Viewer has no read restriction per bundle, so a restricted plugin would protect nothing (section 5 of the specification). When bundles can be restricted, this becomes a step of its own with a matrix of anonymous, signed-in, denied and revoked callers on every address.

## Checks for implementation PRs

Run `npm ci` on a fresh checkout, the Vitest tests of the changed packages, `npm run check` and `npm run build --workspace=apps/bundle-viewer`. Run `npm run test:e2e` for changes of pages and routes. Keep installs on real clients apart from the deterministic tests. Attach the evidence of the tests, the effect on migration, the way back and the risks left open. Update the knowledge bundle, the manuals and `context/` along with the implementation.

### PL03 verification, 2026-12-15

The opt-in trial uses `OKF_PLUGIN_RELEASES=1` on a separate HTTPS origin.
See [Approving plugins](manuals/okf-viewer-documentation/running/approving-plugins.md).
The existing browser suite ran in the default mode (109 passed).
`npm run check` passed with 641 tests and eight skips. The focused release,
contract and backup suite passed all 11 tests. It exercises the managed
handlers with the example library and temporary data, rejects a stale
revision, aborts the catalog update inside SQLite, verifies the previous
download, and rolls back after six approvals. The interruption is a
database error simulation. Power loss and hosted client installs remain
untested. No production library was migrated.

### PL04 verification, 2026-12-15

Run `npm run build --workspace=apps/bundle-viewer` and then
`OKF_TEST_PLUGIN_BUILD=1 npm run check`. The extra test starts the
standalone server on loopback with a temporary store. It checks the
legacy paths and the internal handler, the landing page, both installation
documents, the 307 destination, the downloaded ZIPs and withdrawal.
The store tests cover an update between discovery and download, an
unreadable store and disabled skills. The 109 browser tests run in live
mode. The HTTPS origin in the test is a configured value. Hosted client
installs and the rest of the landing page remain open.

### PL05 verification, 2026-12-15

The [client matrix](test-support/plugins/clients.md) records the manual
ZIP path, including update and rollback on two isolated CLI profiles.
The test used loopback for transport. The public HTTPS path remains
unverified. No hosted marketplace or production migration was started.

After building, run `OKF_TEST_PLUGIN_BUILD=1 OKF_TEST_PLUGIN_BROWSER=1 npm run check`
with Playwright Chromium installed. The browser check covers keyboard
navigation, both languages, narrow screens, copying with and without
clipboard support, file previews and the unsupported client message.

The production build passed. The full check with both flags passed
642 tests with eight skips. All 109 live-mode browser tests passed.
PL06 should measure the cost of checking preview text against the ZIP
digest. The landing page currently reconstructs the plugin ZIP in memory
for that comparison. Download requests continue to serve stored bytes.

### PL06 verification, 2026-12-15

The [rehearsal](test-support/plugins/recovery.md) covers the example
inventory, backup, restore, failures and Linux measurements. The first
item stays open for a real deployment. Identify consumers, check capacity,
verify the backup and review the live report before scheduling a switch.
No production downloads changed.

### PL07 verification, 2026-12-15

The [client matrix](test-support/plugins/clients.md) covers installation.
The integration test in `apps/bundle-viewer/test/plugin-mcp.test.ts`
checks the exported instructions and snapshot without a connection and
calls the MCP route separately with a valid, missing and revoked key.
It checks that live content changes independently of the approved ZIP.
The second item stays open for a model session that demonstrates the
offline response and actual citations in all three cases.
