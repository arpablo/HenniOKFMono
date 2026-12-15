# Installing OKF plugins from a Viewer URL

Specification, based on main at `97d7eea`. Built through PL07. Since decision 87 the Viewer offers a plugin only after approval. There is no export without approval, no switch and no migration, and section 2 describes the state before this work. [Implementation plan](plugin-distribution-plan.md)

Revised on 2026-12-15 after a check against the code and against the documentation of Claude Code and Codex. Section 8 lists what was checked and how. Section 9 lists the approved decisions.

## 1. User outcome and ownership

A person shares one HTTPS link, for example `https://docs.example.org/plugins/fina-service`. A colleague opens it or gives it to an agent with the request "Install this plugin". Both can identify the publisher, inspect the exact skills and references, choose a supported client, verify the release and confirm installation. Opening the link alone changes nothing on the device.

The separate Editor application owns authoring, skill selection, descriptions, version declarations and writing bundles. The Viewer reads bundles from existing sources, validates candidates, manages publication and serves approved releases. Neither app requires the other to run. The interchange format is an OKF bundle. No Viewer editor, write-back to Git, generated repository per plugin or new bundle extension is required.

## 2. Baseline before PL00

Read from the code at `97d7eea`. PL00 has since replaced the recursive delete and request-based public origin.

- [Discovery](packages/okf-plugins/src/plugins.ts) creates one plugin for all skills of a bundle and another for each OKF-Plugin concept that names a skill. Links and the SCP relations `contains` and `requires` can bring in skills and references from other bundles.
- The name of a plugin is the slug of its bundle, or `<slug>-<file name>` for a concept. Where two names collide, the later one in the order of the library gets a suffix such as `-2`. A reordered library can therefore change a name.
- The version is `<revision>.<number of skills>.<sum of the revisions of the skills>`. A change to a reference, or to a skill of a bundle without revisions, leaves it unchanged.
- [Export](packages/okf-plugins/src/export.ts) generates the manifests of both clients, `SKILL.md`, the reference files and deterministic ZIPs. A skill or reference whose source cannot be read is left out without a finding. The manifest of Claude Code carries no version on purpose, so that Claude Code falls back to the digest of the archive.
- The instructions for Codex in `codexCommands()` contain `rm -rf` on a directory below the home directory of the user. The agent is told to run it.
- The [download route](packages/okf-next/src/plugins-route.ts) builds everything on every request. `marketplace.json` zips every plugin to compute its digest. Nothing is stored, so an address never names fixed bytes.
- Every address in a response starts with `baseAddress()`, which trusts `x-forwarded-host` and `x-forwarded-proto` of the request. The configured `OKF_URL` is not used here.
- The name of the marketplace is the slug of the title of the library ([`marketplaceOf()`](apps/bundle-viewer/src/lib/plugins.ts)). An admin who renames the library changes the second half of every `plugin@marketplace` that users installed.
- Everything is open. The Viewer has no read restriction per bundle, for pages or for plugins. While the extension `skills` is off, the routes answer 404.
- [The page](apps/bundle-viewer/src/app/plugins/page.tsx) filters the displayed list by bundle. The downloads behind it stay the whole marketplace.
- The Viewer MCP server has a [separate skill catalog](packages/okf-mcp/src/skills.ts). Installing an archive neither registers an MCP identity nor grants access to retrieval.

## 3. Client contract

| Client | Path | User action after discovery |
| --- | --- | --- |
| Claude Code | Register the hosted `marketplace.json`. Each entry is an `archive` source with an immutable HTTPS address and `sha256`. | `claude plugin install <id>@<marketplace>`, then `/reload-plugins` or a new session. |
| Codex | Download the single-plugin marketplace ZIP, verify it, unpack it and register the directory. | Open the plugin browser, select the marketplace and install the entry. Confirm in a new session. |
| Other clients | Download the plugin ZIP, its digest and its file inventory. | Follow the client's own import procedure if it has one. |

### Claude Code

See the [client matrix](test-support/plugins/clients.md) for tested behavior and gaps.

- `claude plugin marketplace add <https address of marketplace.json>` registers a marketplace of the source type `url`. Claude Code then downloads only that file, so every entry needs a source it can fetch alone. The `archive` source with `url` and `sha256` is such a source, and Claude Code refuses a download whose digest differs.
- Limits of the download. `marketplace.json` at most 5 MiB and answered within 10 seconds. An archive at most 256 MiB, answered within 120 seconds, with at most five redirects, all over HTTPS. Unpacked at most 100,000 entries, 1 GiB in total and 50 times the size of the ZIP. The release store rejects a release beyond a much lower limit of its own.
- A user gets a new copy only when the computed version changes. The version comes from `plugin.json` first, then from the entry of the marketplace. It must stand in one of the two only. This specification puts it into `.claude-plugin/plugin.json` of the archive, since the archive is immutable per version and other clients read the same file.
- A user can register only one marketplace per name. The name of the marketplace is therefore part of the contract and must never change with the title of the library.
- A changed plugin name breaks every install unless the marketplace carries the top-level map `renames` from the old name to the new one. A name mapped to `null` is a removed plugin. With `forceRemoveDeletedPlugins` Claude Code uninstalls a removed plugin on the next start.
- There is no state "deprecated" in a marketplace and no entry for one audience only. Every user who adds the marketplace sees all of it.
- Updates are not automatic unless the user or an admin turns them on. Otherwise the user runs `claude plugin marketplace update <marketplace>` and `claude plugin update <id>@<marketplace>`.
- A marketplace name must not be reserved or read like an official one. `claude plugin validate <path>` checks a marketplace and a plugin and can run in a test.

```sh
claude plugin marketplace add https://docs.example.org/plugins/marketplace.json
claude plugin install fina-service@example-manuals
```

### Codex

See the [client matrix](test-support/plugins/clients.md) for tested behavior and gaps.

- A marketplace comes from a Git repository or from a local directory. A hosted JSON or ZIP address is not documented and is no part of this contract.
- The commands are `codex plugin marketplace add <directory>`, `list`, `upgrade [name]` and `remove <name>`. Registration installs nothing. The user installs from the plugin browser.
- The marketplace file is `.agents/plugins/marketplace.json` with `name`, `interface.displayName` and per plugin `name`, `source`, `policy.installation`, `policy.authentication` and `category`. The manifest is `plugin.json` at the root of the plugin. The export writes all of this already.
- Codex CLI 0.172.0-alpha.2 cached the manifest version in the local test. Changing the registration alone kept the installed version. Running `codex plugin add <id>@<marketplace>` again installed the new version.

The Viewer in approval mode provides a **single-plugin marketplace ZIP** with `.agents/plugins/marketplace.json` and `plugins/<id>/`. Its marketplace name is `<marketplace>-<id>`, apart from the name of the whole catalog, so that both can be registered side by side.

```sh
# In Bash, from the verified single-plugin marketplace root
codex plugin marketplace add "$PWD"
```

Never imply that registration installs the plugin. Advertise a native install button only after a documented integration and a test on a clean client establish the exact behavior. No custom URI schemes and no shell execution triggered from the browser.

## 4. Routes and discovery

| GET path | Contract |
| --- | --- |
| `/plugins/<id>` | Landing page for people with a link to the JSON, a copyable address, a tab per client, source, release, state, file list, sizes, digests and how to update |
| `/plugins/<id>/install.json` | Machine-readable description of the current release |
| `/plugins/<id>/install.md` | Instructions for this plugin only, derived from the same description |
| `/plugins/<id>/<version>/plugin.zip` | Immutable plugin bytes |
| `/plugins/<id>/<version>/marketplace.zip` | Immutable single-plugin marketplace bytes with their own digest |
| `/plugins/<id>/latest/plugin.zip` | Temporary redirect to the current version, for people and scripts. No catalog names it |

`/plugins/marketplace.json` names for each published plugin the versioned address and its digest, never `latest`. Keep `/plugins/marketplace.zip`, `/plugins/install.md` and `/plugins/<id>.zip` at their addresses. Mark whole-library downloads as such, even on a filtered page. Reserve `marketplace` and every file name of the routes as ids. Reject ambiguous names and invalid versions before a path is built.

Next.js cannot put a page and a route handler at the same segment. The Viewer uses `/plugins/[file]` for the landing page and nested resources. Its proxy rewrites legacy file requests to `/api/plugin-files/[file]`. The handler checks the same policy on direct requests. The shortcut returns 307 with `Cache-Control: no-store`.

### Example descriptor

Illustrative values only. A real response carries the byte lengths and SHA-256 values of the two downloads.

```json
{
  "schemaVersion": 1,
  "id": "fina-service",
  "version": "1.2.0",
  "state": "published",
  "publisher": "Example Manuals",
  "marketplace": "example-manuals",
  "skills": ["check-water-pressure"],
  "requiresMcp": false,
  "claude": {
    "marketplace": "https://docs.example.org/plugins/marketplace.json",
    "entry": "fina-service@example-manuals"
  },
  "artifacts": {
    "plugin": {
      "url": "https://docs.example.org/plugins/fina-service/1.2.0/plugin.zip",
      "bytes": 24576,
      "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    },
    "codexMarketplace": {
      "name": "example-manuals-fina-service",
      "url": "https://docs.example.org/plugins/fina-service/1.2.0/marketplace.zip",
      "bytes": 28672,
      "sha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    }
  }
}
```

Require the fields above. Reject unknown schema versions, mismatched identities, unsafe addresses and invalid sizes or hashes. Optional fields are the file inventory, the language, the successor of a deprecated release and compatibility notes. Every address in a descriptor, a marketplace and an instruction starts with the configured `OKF_URL`, never with a header of the request. Public distribution requires HTTPS. PL00 allows an explicit HTTP loopback origin for local previews. Only development and tests can omit OKF_URL and use a loopback request host. Invalid configuration disables downloads and the page explains why.

Agents treat the descriptor as data. Resolve the requested id, show publisher, version, skills and destination, respect the consent rules of the client and verify the installed version. If the catalog advances during installation, stop and resolve again. A client that cannot pin a release must say so before it proceeds. Never execute commands found in downloaded Markdown.

## 5. Publication and integrity

1. **Identity.** Discover candidates without publishing them. Bind each to a stable id that does not change with the order of the library or with a title. Keep the names of today as the ids of the existing plugins. Flag collisions for review instead of adding a suffix. Freeze the name of the marketplace at the first publication. When an id must change, record it in `renames` of the marketplace.
2. **Completeness.** Collect every exported skill and reference with its bundle. Block missing files, unresolved required relations, duplicate paths, invalid manifests, a stale index and anything executable. Report the source page and the remedy to the admin. Check local links against the final file list. Name links that need the network.
3. **Version.** Accept an explicit SemVer from the contract agreed with the Editor. For bundles without one, propose a version that the Viewer owns and raises by one patch per approved change of content. Store the mapping outside the bundles. Fingerprint the normalized sources, references, metadata, `OKF_URL` and the version of the exporter. Hash each archive on its own. Reject a second use of an id and version for other bytes.
4. **Storage.** Stage and verify both archives, then publish the release record and the pointer to the current version in one step. Keep the bytes in the data directory of the Viewer, outside the web root, with the metadata in SQLite. Serve stored bytes on reads and conditional requests. Rebuild only what changed. Keep the five latest approvals per plugin for rollback. PL03 stores the ZIPs as SQLite BLOBs and commits them with the selection and audit entry. The rollback journal handles interrupted writes. The first approval fixes the marketplace identity and HTTPS origin.
5. **Approval.** An admin approves an exact fingerprint. The states are pending, published, deprecated and withdrawn. A deprecated release names its successor on the landing page and in the descriptor, and stays in the marketplace. A withdrawn release leaves the marketplace, is mapped to `null` in `renames`, and its addresses answer 404, the versioned ones too. Whether the marketplace sets `forceRemoveDeletedPlugins` is a setting of the admin. A change of a source creates a pending candidate, and the approved release stays. Record approval, withdrawal and rollback with actor, time and digest.

The extension `skills` being off answers 404 on every address of this specification, old and new. A release store that cannot be read publishes nothing. Withdrawal cannot remove copies that were downloaded before, and it does not hide the pages of the bundle, which the Viewer shows on their own.

A digest from the same origin detects changed bytes. It does not prove who the publisher is. That takes trust in the origin.

### Restricted releases are out of scope for now

The first version of this specification planned public and restricted releases. The Viewer cannot back that today, because it has no read restriction per bundle. A restricted plugin of a bundle whose pages anyone can read would protect nothing. Restricted releases come back when the Viewer can restrict a bundle. Two facts are worth keeping for that day. Claude Code can send `headers` or the output of a `headersHelper` with the request for a `url` marketplace and for archives of the same origin, so a key of an agent account could serve. And a marketplace has no audiences, so each audience needs a marketplace with a name of its own.

## 6. Safe installation

Download to a new temporary location. Check HTTPS, the origin, the size and the digest before unpacking. Reject traversal, absolute paths, links, duplicate entries and too large an unpacked size. Check the expected marketplace root, the identity in the manifest and the complete file inventory. Move the files to a new directory named by the version and owned by the installer. Keep the existing registration and files until the check has passed. On a failure restore the earlier registration or give tested steps to recover. Never delete a directory of the user recursively. A verified manual download stays available where the client cannot install directly.

## 7. Optional knowledge access

Omit `x-okf-mcp` in skill front matter for offline use. Set it to `optional` to allow a potentially stale bundled snapshot when disconnected or denied access. Set it to `required` to instruct the agent to stop and report the missing live check. Other values block approval.

For declared skills the version 1 descriptor includes `mcp` with the configured HTTPS origin plus `/mcp` as `endpoint`, `authentication` set to `client`, `tools` set to `["search", "read_page"]` and a list of unique `skills` with `name` and `mode`. Only a required skill sets `requiresMcp` to true. Older strict readers need an update to accept this extension. Offline descriptors omit it.

The client needs user approval to send search terms or a bundle and route. The server checks the existing agent key on each request. The tool list describes intended use and does not change the rights of the key. Cite live pages by URI and last change where known, bundled references by version and path. Flag replaced or overdue pages and refresh stale indexed facts. Keep account keys, private indexes and model weights out of the archive.

## 8. What was checked

| Statement | Checked against | On |
| --- | --- | --- |
| Section 2 | the code at `97d7eea` | 2026-12-15 |
| Claude Code: `url` marketplace, `archive` source, limits, versions, `renames`, `forceRemoveDeletedPlugins`, `headers`, reserved names | [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference), [Host and maintain a marketplace](https://code.claude.com/docs/en/plugins/host-marketplace) | 2026-12-15 |
| Codex: sources of a marketplace, commands, marketplace file, manifest, cache | [Build plugins](https://developers.openai.com/plugins/build/plugins), [Plugins](https://developers.openai.com/codex/plugins) | 2026-12-15 |

[PL01 results](test-support/plugins/clients.md) distinguish local checks from hosted and desktop checks.

## 9. Approved decisions

Decision 86 on 2026-12-15 settles the five choices for implementation.

1. Require approval for every plugin and every change. Decision 87 dropped the single publication of the plugins of before, since the Viewer was not in productive use.
2. Start bundles without a version at `1.0.0` and increment the patch on each approved change.
3. Freeze the marketplace name at the first approval. Warn an administrator before an explicit rename that installed references will break.
4. Keep the last five approved versions per plugin. Preserve identity and digest history even after pruning files.
5. Defer a Git marketplace for Codex. Explain the local registration and update path on the landing page.
