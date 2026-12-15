import { readFileSync, statSync } from "node:fs";

/** Opt-in Linux loopback measurements. Each wave includes a real reading page. */
export async function measureDelivery(origin: string, pid: number, file: string, id: string) {
  const download = "/plugins/" + id + ".zip";
  const reading = "/bundles/okf-review-skills";
  async function timed(url: string) {
    const start = performance.now();
    const response = await fetch(origin + url);
    if (response.status !== 200) throw Error(url + " returned " + response.status);
    await response.arrayBuffer();
    return performance.now() - start;
  }
  function p95(values: number[]) {
    return Number(values.sort((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1].toFixed(2));
  }
  await timed(download);
  await timed(reading);
  const rows = [];
  for (const concurrency of [1, 4]) {
    const downloads: number[] = [];
    const pages: number[] = [];
    for (let wave = 0; wave < 30; wave++) {
      const [page, ...times] = await Promise.all([
        timed(reading),
        ...Array.from({ length: concurrency }, () => timed(download)),
      ]);
      pages.push(page);
      downloads.push(...times);
    }
    const status = readFileSync("/proc/" + pid + "/status", "utf8");
    rows.push({
      concurrency,
      downloads: downloads.length,
      pages: pages.length,
      zipP95Ms: p95(downloads),
      pageP95Ms: p95(pages),
      serverPeakKiB: Number(status.match(/VmHWM:\s+(\d+)/)?.[1]),
      storeBytes: statSync(file).size,
    });
  }
  return rows;
}
