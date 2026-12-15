# Implementation plan for Viewer plugin distribution

[Specification](plugin-distribution.md) · Proposed work on top of `d29c1ed`. All items are open. This branch documents the design only.

## Delivery sequence

The first usable milestone is one approved public plugin installed from a shared Viewer link in each supported client. Keep the Editor in a separate application. Use the existing review-skills example and disposable libraries for development. Do not publish production bundles during tests.

| PR | Deliverable | Depends on | Engineering days |
| --- | --- | --- | ---: |
| PL01 | Client evidence and safe installation guidance | — | 1–2 |
| PL02 | Stable identities and complete exports | PL01 | 2–3 |
| PL03 | Release storage and publication policy | PL02 | 3–5 |
| PL04 | Single-plugin endpoints and legacy routing | PL03 | 2–4 |
| PL05 | Viewer page and client acceptance | PL04 | 2–4 |
| PL06 | Restricted distribution and operational rollout | PL05 | 3–5 |
| PL07 | Optional MCP integration | PL06 and retrieval authorization | 2–4 |

Allow 10–18 engineering days through PL05 for one developer, excluding access to client environments, review delays and Editor development. Re-estimate after PL01. Ship the new flow behind a separate rollout switch subordinate to the existing skills switch.

## PL01. Confirm what each client accepts

- [ ] Record CLI and desktop versions, OS, distribution policy, official source links and actual commands in a compatibility matrix. Distinguish marketplace registration, installation, activation, refresh and removal.
- [ ] Test a public HTTPS Claude marketplace with a pinned archive and a Codex local marketplace with exactly one entry. Test a Git source separately if available. Investigate direct hosted URL support without making it a dependency.
- [ ] Remove the destructive directory replacement in `packages/okf-plugins/src/export.ts`. Check instructions in the UI, Markdown, examples and manuals. Provide manual steps until a safe automated path is verified.

**Accept** when existing files survive download, verification and extraction failures. Demonstrate discovery of the expected skill in a new session or record the unsupported client and suppress its automatic action.

## PL02. Validate a frozen candidate

- [ ] Extend `packages/okf-plugins` with a typed validation report and a single-plugin marketplace builder. Preserve read-only bundle access. Agree on the optional source ID and version contract with the future Editor. Keep legacy inputs valid.
- [ ] Resolve cross-bundle dependencies once per snapshot. Fail incomplete exports with actionable findings. Recheck source fingerprints before committing output.
- [ ] Add fixtures for missing sources, moved pages, dangling references, duplicate slugs, reserved names, language variants and reordered libraries. Validate manifests with client tooling where available.

**Accept** when the same snapshot produces identical bytes, a reference-only edit changes the fingerprint, IDs survive reordering and incomplete candidates never reach a catalog. Unzip the Codex fixture with an independent reader and verify exactly one plugin and all required files.

## PL03. Approve and store immutable releases

- [ ] Add Viewer-owned persistence for stable identity, version, source fingerprints, dependency IDs, archive hashes and lengths, audience, state, current pointer and audit history. Enforce unique ID/version pairs and compare-and-swap updates. Keep the pure exporter free of account and database writes.
- [ ] Stage on the destination filesystem, verify both files and commit the pointer only after durable writes. Clean orphaned staging files after interruption. Never overwrite an existing version.
- [ ] Add admin-only review, approval, deprecation, withdrawal and rollback. Validate the session and request origin for mutations. Deny missing permissions and recheck all source grants. Until PL06, serve only explicitly public releases.

**Accept** when concurrent approvals cannot change an approved version, interrupted writes preserve the previous download and withdrawing a dependency denies the affected release. A non-admin cannot mutate publication state.

## PL04. Serve one release consistently

- [ ] Implement the route table in `packages/okf-next` and the Viewer App Router. Share one authorized resolver across HTML, JSON, Markdown, aliases and downloads. Redirect only to a currently authorized release on the canonical origin.
- [ ] Preserve old file addresses through internal rewrites. Cover `marketplace.zip` name collisions, malformed IDs and direct internal handler requests. Keep the catalog digest and versioned download consistent across refreshes.
- [ ] Reuse stored bytes and ETags. Reject unauthorized requests before processing conditional headers. Test the disabled extension and unavailable policy storage.

**Accept** when a production Next.js build serves every old and new URL without a route conflict. Compare descriptor fields with actual ZIP lengths, hashes and identities. Simulate an update between discovery and download. The old authorized pinned URL still yields the original bytes.

## PL05. Deliver the shared link

- [ ] Add the bilingual detail page, copy link, artifact inventory, client-specific instructions, explicit whole-marketplace label and accessible failure states. Distinguish registration from successful installation. Keep authoring outside the Viewer.
- [ ] Test keyboard navigation, narrow layouts, clipboard fallback and unresolved client support. Render skill descriptions as untrusted text.
- [ ] Start with only the landing URL on two disposable client profiles. Follow the published instructions, inspect the installed skill, update it, restore the previous version and remove it. Verify no unrelated plugin was installed. Repeat with a corrupt download and an existing destination.

**Accept** when the tested client matrix records success or an explicit manual fallback for each path. Claim the two-client installation milestone only after both installations succeed. Publish sanitized results with client versions and observed failures.

## PL06. Migrate and operate on the KVM 4

- [ ] Inventory current public exports, dependencies, URL collisions and affected users. Back up the data directory. Dry-run import as pending candidates and review each audience before switching routes. Keep new discovery disabled until the administrator accepts the migration report.
- [ ] Test anonymous, authenticated, denied and revoked callers on every surface, including old archives and 304 responses. Verify that a filtered bundle page cannot imply a filtered full download. Test native authenticated flows separately from browser downloads.
- [ ] Measure cold export time, warm download p95, reader p95, peak RSS and disk growth with one and multiple downloads. Confirm warm requests perform no archive rebuild. Exercise disk exhaustion, source removal, backup restore and cache invalidation.
- [ ] Document retention, logs, operator recovery and client-side rollback. Restore the last authorized pointer for bad content. For a policy failure disable publication across old and new paths before restoring state. Never fall back to unrestricted automatic export.

**Accept** with zero unauthorized metadata or bytes in the access matrix, a successful restore and measured resource headroom. Verify that disabling distribution leaves ordinary reading available.

## PL07. Optional hybrid retrieval

- [ ] Declare which skills need a live MCP connection. Show endpoint, data transfer and offline limitations before installation. Keep authentication in the client.
- [ ] Exercise the same skill with an allowed agent, a revoked agent and no connection. Keep current source citations distinct from bundled references.

**Accept** when installation alone grants no retrieval access, a revoked agent receives no protected passage and offline instructions disclose unavailable live data.

## Checks for implementation PRs

Run `npm ci` on a fresh checkout, focused Vitest tests for changed packages, `npm run check` and `npm run build --workspace=apps/bundle-viewer`. Run `npm run test:e2e` for UI and routing changes. Keep real client installs separate from deterministic CI. Attach test evidence, migration impact, rollback and unresolved risks. Update the knowledge bundle, manuals and context alongside the implementation.
