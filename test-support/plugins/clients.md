# Plugin client evidence

2026-12-15, Linux x64, isolated user directories. PL01 is partial.
The fixture used the existing exporter, the first plugin of
`examples/okf-review-skills` and the test marketplace `docs`.
Only the disposable second copy changed its Codex manifest versions
from 1.3.5 to 1.3.6 to exercise updates.

| Client | Check | Result |
| --- | --- | --- |
| Codex CLI 0.172.0-alpha.2 | `codex plugin marketplace add <first>`, then `codex plugin add okf-review-skills@docs` | Registered and installed. A separate `codex plugin list` process reported installed and enabled at 1.3.5. The versioned cache held all three SKILL.md files. |
| Same | Add a second root with the same marketplace name | Rejected until the first registration was removed. The first root remained listed. |
| Same | `codex plugin marketplace remove docs`, register the second root, list plugins | The source changed but 1.3.5 stayed installed. Repeating plugin add installed 1.3.6. Plugin remove and marketplace remove succeeded. |
| Claude Code 2.1.347 | `claude plugin validate marketplace.json` on the production server response with HTTPS archive URLs | Passed without warnings. This validates the catalog structure locally. |
| Claude Code 2.1.347 | `claude plugin validate <root>/.claude-plugin/marketplace.json` and `claude plugin validate <root>/plugins/okf-review-skills` | Both local manifests passed with warnings for missing author and version. Three skills detected. The separate directory submission checks flagged missing license and icon. A directory submission would require license review. |
| Claude Code 2.1.347 | `claude plugin marketplace add <first>`, `claude plugin install okf-review-skills@docs`, `claude plugin list` | Enabled from the local directory with version reported as unknown. Uninstall and marketplace removal succeeded. |
| Codex CLI 0.172.0-alpha.2 | Switch the registration back to the first folder and repeat plugin add | A new CLI process listed 1.3.5 as installed and enabled again. |

## Viewer smoke test

A standalone production build with the example library and an explicit
loopback origin served the generated Bash block. A forged forwarded host
appeared in neither the plugin page nor the installation guide. Running
the block, removing just the test registration and repeating the block
left two complete folders with identical digests. Both registrations
succeeded. A simulated download with a mismatched ETag exited before
extraction or registration.

## Follow-up with the PL02 archives

The same client versions ran locally with isolated profiles. For the original
fixture, a fresh `codex app-server` process received `initialize`, `initialized`
and `skills/list` with `forceReload`. It reported all three plugin skills
enabled, including after a failed duplicate marketplace registration.
After removal a new process returned none of those skills.

Using the example library and marketplace name `docs`, unpack each ZIP
from `reviewReleases()` into a separate empty folder. Run the marketplace
and plugin validators above, then register the folder in each client,
install the entry, check the list and remove the plugin and registration.

| Entry | Claude Code | Codex CLI and fresh app server |
| --- | --- | --- |
| `okf-review-skills@docs-okf-review-skills` | Enabled at 1.0.0 | 1.0.0, three enabled skills |
| `okf-review-skills-conformance@docs-okf-review-skills-conformance` | Enabled at 1.0.0 | 1.0.0, only the OKF and SCP checks |

Claude Code validated both marketplace and plugin manifests. The missing
version warning disappeared. Author warnings and separate directory
submission findings remain. Both clients removed the test installations.
The tests did not invoke a model or publish a library.

## PL05 shared page, 2026-12-15

The starting point was the local landing page of `okf-review-skills`.
The test followed its link to `install.json` and used the linked
single-plugin marketplace ZIP. The test mapped the configured HTTPS
origin to the loopback server. A separate local script verified length,
digest, safe paths and identities before extracting into a new directory.
It rejected a flipped byte and refused an existing destination. These
checks happened before invoking the clients. The browser installs nothing.

In Bash, start in the extracted root. For this fixture the entry was
`okf-review-skills@okf-viewer-okf-review-skills`. The update changed a
reference only in the temporary example copy. Each switch removed that
entry and its registration, then used the retained target directory.

| Client | Registration and installation | Update, rollback and removal |
| --- | --- | --- |
| Claude Code 2.1.347 | A bare dot was rejected. `claude plugin marketplace add "$PWD"` followed by `claude plugin install <entry>` enabled 1.0.0. | `claude plugin list` showed 1.0.1 and then 1.0.0. `claude plugin uninstall <entry>` and `claude plugin marketplace remove <name>` removed the test installation. |
| Codex CLI 0.172.0-alpha.2 | Both a dot and `codex plugin marketplace add "$PWD"` worked. `codex plugin add <entry>` enabled 1.0.0. | `codex plugin list` showed 1.0.1 and then 1.0.0. A fresh app server reported all three skills after each install and none after `codex plugin remove <entry>` and `codex plugin marketplace remove <name>`. |

The ZIP contained one marketplace entry. No other user plugin was
installed. Claude Code read the three skills from the registered folder.
The three cached Codex SKILL.md files matched the extracted 1.0.0 files
byte for byte. No model was invoked. Both profiles were isolated. The
Chromium tests used English at 1280 pixels and German at 320 pixels.

## PL07 mixed skills, 2026-12-15

Claude Code 2.1.347 and Codex CLI 0.172.0-alpha.2 installed and enabled
`docs@okf-viewer-docs` 1.0.0 from the extracted local marketplace in
separate temporary profiles. Codex app-server listed `docs:check`,
`docs:extra` and `docs:local` as enabled. The cached required skill
matched the ZIP byte for byte. Both profiles removed the plugin and
marketplace afterwards. Claude validated the manifests with author
warnings. Directory submission would need license information. No
submission took place.

The MCP route test used a temporary agent key and a changed page.
The client profiles had no live connection. No model was invoked.

## Still open

- Codex desktop and interactive plugin browser, invocation in a fresh session and rollback after a failed update. A CLI listing alone does not demonstrate invocation.
- Claude Code registration over public HTTPS, archive installation, wrong digest, version changes, renames, removal and refresh. No public test endpoint was provisioned. The validator checked both the directory catalog and the hosted catalog file locally.
- No native install action is enabled on this evidence. Treat the observed CLI behavior as version-specific.
