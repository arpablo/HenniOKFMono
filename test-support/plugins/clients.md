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

## Still open

- Codex desktop and interactive plugin browser, invocation in a fresh session and rollback after a failed update. A CLI listing alone does not demonstrate invocation.
- Claude Code registration over public HTTPS, archive installation, wrong digest, version changes, renames, removal and refresh. No public test endpoint was provisioned. The validator checked both the directory catalog and the hosted catalog file locally.
- No native install action is enabled on this evidence. Treat the observed CLI behavior as version-specific.
