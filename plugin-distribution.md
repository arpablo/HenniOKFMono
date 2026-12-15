# Installing OKF plugins from a Viewer URL

Proposed specification, based on main at `d29c1ed`. [Implementation plan](plugin-distribution-plan.md)

## 1. User outcome and ownership

A person shares one HTTPS link, for example `https://docs.example.org/plugins/fina-service`. A colleague opens it or gives it to an agent with the request “Install this plugin”. Both can identify the publisher, inspect the exact skills and references, choose a supported client, verify the release and confirm installation. Opening the link alone changes nothing on the device.

The separate Editor application owns authoring, skill selection, descriptions, version declarations and writing bundles. The Viewer reads bundles from existing sources, validates candidates, manages publication permissions and serves approved releases. Neither app requires the other to run. The interchange format is an OKF bundle. No Viewer editor, write-back to Git, generated repository per plugin or new bundle extension is required.

## 2. What works today

- [Discovery](packages/okf-plugins/src/plugins.ts) creates a plugin for all skills of a bundle and another for each populated OKF-Plugin. Links and SCP relations can include skills and references from other bundles.
- [Export](packages/okf-plugins/src/export.ts) generates client manifests, SKILL.md, reference files and deterministic ZIPs. Missing sources can silently drop files. The computed version can stay unchanged when a reference changes.
- [The page](apps/bundle-viewer/src/app/plugins/page.tsx) filters the displayed list by bundle. The [download route](packages/okf-next/src/plugins-route.ts) builds the whole marketplace on demand. A list filter grants no isolation. The existing public endpoints remain relevant during migration.
- The Viewer MCP server has a [separate skill catalog](packages/okf-mcp/src/skills.ts). Installing an archive neither registers an MCP identity nor grants access to retrieval.

## 3. Client contract

| Client | Supported path to validate | User action after discovery |
| --- | --- | --- |
| Claude Code | Register the hosted marketplace.json. Each entry points at an immutable HTTPS archive with SHA-256. | Install the named entry from the registered marketplace. |
| Codex CLI | Register a verified local marketplace root. Optionally register an operator-provided Git marketplace at a reviewed revision. | Open the plugin browser, select the marketplace and install the named entry. Confirm availability in a fresh session. |
| Other clients | Download the plugin ZIP, digest and file inventory. | Follow the client's own import procedure if supported. |

Documentation basis: [Claude Code discovery](https://code.claude.com/docs/en/discover-plugins), [archive sources](https://code.claude.com/docs/en/plugins/marketplace-reference#archive-plugin-source), [OpenAI plugin distribution](https://developers.openai.com/plugins/build/plugins) and [Codex plugin browser](https://developers.openai.com/codex/plugins). Record exact tested versions before enabling commands. The documented Git URL support in Codex does not establish support for arbitrary hosted JSON or ZIP URLs.

Example Claude Code commands for an approved public release:

```sh
claude plugin marketplace add https://docs.example.org/plugins/marketplace.json
claude plugin install fina-service@okf-viewer
```

For Codex, provide a **single-plugin marketplace ZIP** containing `.agents/plugins/marketplace.json` and `plugins/fina-service/`. After verification and extraction, the user supplies the absolute root path.

```sh
codex plugin marketplace add "$verified_marketplace_root"
```

Use a stable, distinct marketplace name for the single-plugin package, separate from the complete catalog. Detect existing registrations and show client-tested update instructions. Never imply that registration installs the plugin. Advertise a native install button only after a documented integration and a clean-client test establish the exact behavior. No speculative custom URI schemes or browser-triggered shell execution.

## 4. Routes and discovery

| GET path | Contract |
| --- | --- |
| `/plugins/<id>` | Human landing page with an alternate JSON link, copyable URL, client tabs, source, release, access requirements, file list, sizes, digests and update instructions |
| `/plugins/<id>/install.json` | Machine-readable description of the current authorized release |
| `/plugins/<id>/install.md` | Instructions for this plugin only, derived from the same description |
| `/plugins/<id>/<version>/plugin.zip` | Immutable plugin bytes |
| `/plugins/<id>/<version>/marketplace.zip` | Immutable single-plugin marketplace bytes with their own digest |
| `/plugins/<id>/latest/plugin.zip` | Revalidated temporary redirect to the currently approved version |

Keep the existing `/plugins/marketplace.json`, `/plugins/marketplace.zip`, `/plugins/install.md` and `/plugins/<id>.zip` contracts for authorized content. Mark whole-library downloads explicitly, even on a filtered page. Keep the legacy individual ZIP response direct for clients checking its ETag. Reserve `marketplace` and all route filenames. Reject ambiguous names and invalid versions before path construction.

Next.js already owns `/plugins/[file]` as a route handler. Use one dynamic segment for the detail page and nested resources. Rewrite legacy file requests internally to a distinct handler prefix before page resolution. Apply the same policy to direct requests to that prefix. Never place page.tsx and route.ts at the same segment.

### Example descriptor

Illustrative values only. Production responses carry the actual byte lengths and SHA-256 values of the two different downloads.

```json
{
  "schemaVersion": 1,
  "id": "fina-service",
  "version": "1.2.0",
  "publisher": "Example Manuals",
  "access": "public",
  "skills": ["check-water-pressure"],
  "requiresMcp": false,
  "claude": {
    "marketplace": "https://docs.example.org/plugins/marketplace.json",
    "entry": "fina-service@okf-viewer"
  },
  "artifacts": {
    "plugin": {
      "url": "https://docs.example.org/plugins/fina-service/1.2.0/plugin.zip",
      "bytes": 24576,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    },
    "codexMarketplace": {
      "url": "https://docs.example.org/plugins/fina-service/1.2.0/marketplace.zip",
      "bytes": 28672,
      "sha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    }
  }
}
```

Require the fields above. Reject unknown schema versions, mismatched identities, unsafe URLs and invalid sizes or hashes. Add optional reference inventory, language, replacement and compatibility metadata. Use a configured canonical HTTPS origin for release links and generated commands. Never derive trusted commands from arbitrary request headers or bundle prose.

Agents treat the descriptor as data. Resolve the requested ID, display publisher, version, capabilities and destination, respect client consent rules and verify the installed version. If the catalog advances during installation, stop and resolve again. A client that cannot pin a release must disclose this before proceeding. Never execute commands supplied in downloaded Markdown.

## 5. Publication and integrity

1. Discover candidates without publishing them. Bind each to a stable ID independent of library ordering or title changes. Preserve existing mappings on migration. Flag collisions for review.
2. Collect every exported skill and reference with its bundle identity. Block missing files, unresolved required relations, duplicate paths, invalid manifests, stale index reads and unsupported executable components. Report the source page and remedy to administrators. Validate local links against the final file list. Identify links requiring network access.
3. Accept an explicit SemVer from the separately agreed Editor contract. For legacy bundles propose a Viewer-owned monotonically increasing patch version per approved content change. Store the mapping outside source bundles. Fingerprint normalized source content, references, metadata, canonical origin and exporter version. Hash each final archive separately. Reject reuse of an ID and version for different bytes.
4. Stage and verify both archives, then atomically publish the release record and current pointer. Keep release bytes outside the web root. On a KVM 4 start with SQLite metadata and local files under the Viewer data directory. Reuse artifacts on reads and conditional requests. Rebuild only affected releases. Preserve prior approved versions for rollback subject to retention and authorization.
5. Administrators approve the exact fingerprint and audience. Proposed states are pending, published, deprecated and withdrawn. Deprecation shows the successor. Withdrawal removes access including historical URLs. A source change creates a pending candidate while the prior approved release stays available only if its grants remain valid. Record approval, withdrawal and rollback with actor, time and digest.

Public and restricted releases have separate visibility. Require current permission for all contributing bundles before returning any catalog entry, summary, ZIP, redirect or 304. If the implementation cannot prove this, omit the release. Use the same rule for legacy URLs and cached files. An unavailable policy store denies access. The disabled skills extension returns 404 across the entire surface. Use private, no-store responses for restricted content and revalidation for public downloads. Withdrawal cannot remove previously downloaded copies or protect pages independently exposed by the Viewer.

Support authenticated downloads via the Viewer session first. Offer native registration for restricted resources only after verifying client authentication for both catalog and archive. Keep credentials out of URLs, manifests, instructions and logs. A digest from the same origin detects mismatched bytes. Publisher trust still requires a trusted origin.

## 6. Safe installation and optional knowledge access

Download to a fresh temporary location. Enforce HTTPS, origin, size and digest checks before extraction. Reject traversal, absolute paths, links, duplicate entries and excessive extracted size. Check the expected marketplace root, manifest identity and complete file inventory. Move to a new versioned directory owned by the installer. Preserve the existing registration and files until verification succeeds. On failure restore the previous registration or give tested recovery steps. Never recursively delete an existing user directory. A manual verified download remains available when the client cannot install directly.

Offline packages carry instructions and selected references. A later hybrid mode may use authenticated MCP retrieval for current documentation while retaining reviewed local instructions. Mark online dependencies and stale data explicitly. Use existing agent grants and recheck them at query time. No account keys, private indexes or model weights travel in an archive. Publication and retrieval permissions remain independent.
