# Plugin delivery and recovery rehearsal

2026-12-15. The fixture was `examples/library.json` in a disposable Viewer
data directory. No production data was available and no production
setting changed. The numbers were taken while the store was still
filled by one batch import of both plugins. That import and the export
without approval were removed the same day. The checks below were
repeated with single approvals, the measurements were not.

## Measurements

Run the following on Linux with the checkout and dependencies installed.

```sh
npm run build --workspace=apps/bundle-viewer
OKF_TEST_PLUGIN_BUILD=1 OKF_MEASURE_PLUGINS=1 npx vitest run apps/bundle-viewer/test/plugin-server.test.ts --reporter=verbose
npx vitest run apps/bundle-viewer/test/plugin-recovery.test.ts
```

The Cloud container had a quota of four CPU cores and 16 GiB RAM. It was
not the target VPS. Node 24 ran the standalone Next.js build over loopback.
One cold run took 5426 ms for loading and indexing, 226 ms for review,
export, then 15 ms for the SQLite commit of both plugins. The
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

- The Docker backup service archived the data directory after the
  approvals. The restored store served both exact ZIPs and
  previews after removing the source and without a rebuilt index. No ZIP
  encoder ran on these reads.
- A SQLite page limit forced a full database during an approval. The
  transaction left no selections, releases or audit events. Retrying with
  space restored succeeded. This does not simulate loss of the host filesystem or power.
- A duplicate plugin id failed the review of both conflicting candidates.
  The independent plugin passed. A reference changed after the review
  invalidated the approval.
- The standalone server checked the filtered marketplace label and every
  file address with and without If-None-Match. ZIPs returned 304 for
  matching tags. JSON and Markdown returned their current content.
  With Skills off the archive returned 404 and the reading page returned 200.

See [operator steps](../../manuals/okf-viewer-documentation/running/approving-plugins.md).
