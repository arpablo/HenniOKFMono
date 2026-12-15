# Plugin migration rehearsal

2026-12-15. The fixture was `examples/library.json` in a disposable Viewer
data directory. No production data, client inventory or access logs were
available. No production setting changed.

## Inventory

The marketplace was `okf-viewer`. Both entries passed the dry run without
collisions. The old version numbers count revisions and skills. Check
the new identity and version in each client after migration, especially
when the new number is lower.

| Public ZIP under `/plugins/` | Old version | Initial approval | Dependencies under `okf-review-skills/` |
| --- | --- | --- | --- |
| `okf-review-skills.zip` | 1.3.5 | 1.0.0 | The three skills for OKF, SCP and writing, plus `reference/okf-checklist.md`, `reference/scp-checklist.md`, `reference/report-format.md` and `reference/writing-rules.md` |
| `okf-review-skills-conformance.zip` | 2.2.4 | 1.0.0 | `plugins/conformance.md`, the OKF and SCP skills and the first three references above |

The [client trials](clients.md) used isolated Claude Code and Codex
profiles. They do not identify external consumers. The dry run shows
each legacy filename and its source paths. An operator must reconcile
those with client owners and available access logs before switching.

## Measurements

Run the following on Linux with the checkout and dependencies installed.

```sh
npm run build --workspace=apps/bundle-viewer
OKF_TEST_PLUGIN_BUILD=1 OKF_MEASURE_PLUGINS=1 npx vitest run apps/bundle-viewer/test/plugin-server.test.ts --reporter=verbose
npx vitest run apps/bundle-viewer/test/plugin-migration.test.ts
```

The Cloud container had a quota of four CPU cores and 16 GiB RAM. It was
not the target VPS. Node 24 ran the standalone Next.js build over loopback.
One cold run took 5426 ms for loading and indexing, 226 ms for review,
export and an in-memory import, then 15 ms for the SQLite commit. The
release database grew from absent to 315392 bytes. Its size stayed the
same through the downloads.

After warming both URLs, each of 30 waves requested the root reading page
of `okf-review-skills` and the indicated number of its plugin ZIPs together.
Times include reading the full response. The p95 is the nearest rank
within each set. Peak RSS is the server process high-water mark to date.

| ZIPs per wave | ZIP samples | ZIP p95 | Reading page p95 | Peak RSS |
| --- | --- | --- | --- | --- |
| 1 | 30 | 47.75 ms | 52.48 ms | 407348 KiB |
| 4 | 120 | 44.84 ms | 58.20 ms | 418548 KiB |

The server peak was about 2.5% of the container memory limit. This excludes
the separate import worker, other services and disk cache. The small
sample does not establish a throughput limit or show that more downloads
improve latency. Repeat with representative sizes and other VPS workloads.

## Failure and recovery checks

- The Docker backup service archived the test library before migration
  and again after approval. The restored store served both exact ZIPs and
  previews after removing the source and without a rebuilt index. No ZIP
  encoder ran on these reads.
- A SQLite page limit forced a full database during import. The transaction
  left no selections, releases or audit events. Retrying with space restored
  succeeded. This does not simulate loss of the host filesystem or power.
- A duplicate plugin name excluded both conflicting exports, including
  the suffixed legacy address. The independent bundle remained eligible.
  A changed reference invalidated the previous report. An unavailable
  source blocked the batch.
- The standalone server checked the filtered marketplace label and every
  legacy address with and without If-None-Match. ZIPs returned 304 for
  matching tags. JSON and Markdown returned their current content.
  With Skills off the archive returned 404 and the reading page returned 200.

See [operator steps](../../INSTALL.md#migrating-existing-plugin-downloads).
