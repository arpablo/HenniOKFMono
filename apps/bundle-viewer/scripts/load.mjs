/**
 * The load test: starts the production build of the viewer on a synthetic
 * library, asks it for pages, searches and MCP answers over HTTP, and
 * reports the median, the 95th percentile and the longest time of each.
 * It also reads pages while the index is built anew, and starts the viewer a
 * second time on the same data.
 *
 *   npm run build --workspace=apps/bundle-viewer
 *   npm run load                                  # 1000 and 5000 pages in one bundle
 *   npm run load -- --pages 50000                 # ten bundles of 5000 pages
 *   npm run load -- --pages 1000,5000 --runs 50 --out <file.json>
 *
 * The times depend on the machine: compare only runs on the same one. The
 * script fails when an answer is wrong, never because it was slow. The
 * library and the data directory lie in a temporary directory, which is
 * removed at the end. Needs a free port 3394.
 */

/* global console, fetch, process, setTimeout */

import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  COMMON,
  RARE,
  TYPE,
  writeSyntheticLibrary,
} from "../../../test-support/synthetic-library.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NEXT = path.join(
  path.dirname(fileURLToPath(import.meta.resolve("next/package.json"))),
  "dist/bin/next",
);
const PORT = 3394;
const BASE = `http://localhost:${PORT}`;
const SYNC_TOKEN = "only-for-the-load-test";
/** Requests of each kind before the timed ones. */
const WARM_UP = 4;

const { values: options } = parseArgs({
  options: {
    pages: { type: "string", default: "1000,5000" },
    runs: { type: "string", default: "30" },
    out: { type: "string" },
  },
});
const sizes = options.pages.split(",").map(Number);
const runs = Number(options.runs);
if (![...sizes, runs].every((n) => Number.isInteger(n) && n > 0)) {
  console.error("--pages takes whole numbers with commas between, --runs one whole number.");
  process.exit(1);
}
if (!fs.existsSync(path.join(APP, ".next", "BUILD_ID"))) {
  console.error("There is no build: npm run build --workspace=apps/bundle-viewer");
  process.exit(1);
}

const git = (...args) =>
  execFileSync("git", args, {
    cwd: APP,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
function revision() {
  try {
    return git("rev-parse", "HEAD").trim() + (git("status", "--porcelain") ? "+changes" : "");
  } catch {
    return "unknown";
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function check(right, message) {
  if (!right) throw new Error(message);
}

/** The time of one request until its whole answer is there, and the answer. */
async function timed(address, init) {
  const start = performance.now();
  const answer = await fetch(`${BASE}${address}`, {
    // A guest who has seen the welcome page.
    ...init,
    headers: { cookie: "okf-welcome=seen", ...init?.headers },
    redirect: "manual",
  });
  const body = await answer.text();
  const ms = performance.now() - start;
  check(answer.status === 200, `${address} answered ${answer.status}.`);
  return { ms, body };
}

function summary(times) {
  const sorted = [...times].sort((a, b) => a - b);
  const at = (q) => sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)];
  const middle = sorted.length / 2;
  const median = sorted.length % 2 ? at(0.5) : (sorted[middle - 1] + sorted[middle]) / 2;
  const round = (n) => Math.round(n * 10) / 10;
  return { median: round(median), p95: round(at(0.95)), longest: round(sorted.at(-1)) };
}

const mcp = (args) => ({
  method: "POST",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "mcp-protocol-version": "2025-06-18",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "search", arguments: args },
  }),
});
/** The structured answer of MCP, sent as JSON or as one event of a stream. */
function mcpTotal(body) {
  const json = body.startsWith("{") ? body : body.match(/^data: (.*)$/m)?.[1];
  return JSON.parse(json).result.structuredContent.total;
}
const apiTotal = (body) => JSON.parse(body).total;

/** What is asked for; `total` is the number of results the answer must name. */
function operations({ bundles, found }) {
  const [first] = bundles;
  const page = `/bundles/${first.name}/read/chapter-1/page-50`;
  const of = (name, address, more) => ({ name, address, query: null, ...more });
  return [
    // With one bundle the start page only leads to it.
    ...(bundles.length > 1 ? [of("Start page", "/")] : []),
    of("Start page of a bundle", `/bundles/${first.name}`),
    of("Reading page", page, { contains: "Page 50 of" }),
    of("Search page, word on every page", `/search?q=${COMMON}`, { query: COMMON }),
    of("Search page, rare word", `/search?q=${RARE}`, { query: RARE }),
    of("Suggestions", `/api/search?suggest=1&q=page`, { query: "page" }),
    of("Search, word on every page", `/api/search?q=${COMMON}`, {
      query: COMMON,
      total: found.common,
      read: apiTotal,
    }),
    of("Search with a type", `/api/search?q=${COMMON}&type=${TYPE}`, {
      query: `${COMMON}, type ${TYPE}`,
      total: found.typed,
      read: apiTotal,
    }),
    of("MCP search with a word", "/mcp", {
      query: COMMON,
      init: mcp({ query: COMMON, limit: 20 }),
      total: found.common,
      read: mcpTotal,
    }),
    of("MCP search of a bundle, no word", "/mcp", {
      query: `bundle ${first.name}`,
      init: mcp({ bundle: first.name, type: TYPE, limit: 20 }),
      total: first.found.typed,
      read: mcpTotal,
    }),
  ];
}

/** The most memory the server held so far, in MB; null where Linux does not say it. */
function peakMemory(pid) {
  try {
    const status = fs.readFileSync(`/proc/${pid}/status`, "utf8");
    return Math.round(Number(status.match(/VmHWM:\s+(\d+)/)[1]) / 1024);
  } catch {
    return null;
  }
}

async function stop(server) {
  if (server.exitCode !== null) return;
  const gone = new Promise((r) => server.once("exit", r));
  server.kill();
  await gone;
}

/** Starts the viewer on the library in `dir`; the first answer comes once an index is in use. */
async function begin(dir, library, servers) {
  const log = path.join(dir, `server-${servers.length + 1}.log`);
  const server = spawn(process.execPath, [NEXT, "start", "-p", String(PORT)], {
    cwd: APP,
    stdio: ["ignore", fs.openSync(log, "w"), fs.openSync(log, "a")],
    env: {
      ...process.env,
      OKF_BUNDLE: "",
      OKF_LIBRARY: library.file,
      OKF_DATA: path.join(dir, "data"),
      OKF_URL: BASE,
      OKF_SYNC_TOKEN: SYNC_TOKEN,
      OKF_MCP_PUBLIC: "true",
      OKF_MCP_GUEST_LIMIT: "1000000",
      // No look at the sources of its own while a request is timed.
      OKF_REFRESH_SECONDS: "86400",
    },
  });
  servers.push(server);
  const start = performance.now();
  for (;;) {
    check(server.exitCode === null, `The viewer ended:\n${fs.readFileSync(log, "utf8")}`);
    check(performance.now() - start < 10 * 60_000, "The viewer did not start in 10 minutes.");
    const answer = await fetch(`${BASE}/api/search?q=${COMMON}`).catch(() => null);
    if (answer?.ok) break;
    await wait(100);
  }
  return { server, firstAnswer: Math.round(performance.now() - start) };
}

async function measure(pages) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okf-load-"));
  const servers = [];
  try {
    const library = writeSyntheticLibrary(dir, pages);
    const { server, firstAnswer } = await begin(dir, library, servers);

    const results = [];
    for (const { name, address, init, query, total, read, contains } of operations(library)) {
      const times = [];
      for (let i = 0; i < WARM_UP + runs; i++) {
        const { ms, body } = await timed(address, init);
        if (contains) check(body.includes(contains), `${name}: the page lacks "${contains}".`);
        if (read) {
          const n = read(body);
          check(n === total, `${name}: ${n} results in place of ${total}.`);
        }
        if (i >= WARM_UP) times.push(ms);
      }
      results.push({ name, query, results: total ?? null, runs, ...summary(times) });
    }

    // One page changes; readers go on while the index is built anew.
    const [first] = library.bundles;
    const changed = path.join(dir, "bundles", first.name, "chapter-1", "page-1.md");
    fs.appendFileSync(changed, "\nA kestrel was added.\n");
    let done = false;
    const begun = performance.now();
    const rebuilt = timed("/sync", {
      method: "POST",
      headers: { authorization: `Bearer ${SYNC_TOKEN}` },
    }).finally(() => (done = true));
    rebuilt.catch(() => {});
    const during = [];
    while (!done) {
      during.push((await timed(`/bundles/${first.name}/read/chapter-1/page-50`)).ms);
    }
    await rebuilt;
    const rebuild = Math.round(performance.now() - begun);
    const { body } = await timed("/api/search?q=kestrel");
    check(apiTotal(body) === 1, "The new index lacks the change.");
    results.push({
      name: "Reading page during a rebuild",
      query: null,
      results: null,
      runs: during.length,
      ...summary(during),
    });
    const peak = peakMemory(server.pid);

    // Nothing changed since: the viewer goes on with the index it has.
    await stop(server);
    const again = await begin(dir, library, servers);
    const kept = await timed("/api/search?q=kestrel");
    check(apiTotal(kept.body) === 1, "The index lacks the change after the restart.");
    return {
      pages,
      bundles: library.bundles.length,
      firstAnswerMs: firstAnswer,
      rebuildMs: rebuild,
      restartMs: again.firstAnswer,
      peakMemoryMb: peak,
      results,
    };
  } finally {
    for (const server of servers) await stop(server);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const report = {
  at: new Date().toISOString(),
  revision: revision(),
  runtime: `Node.js ${process.versions.node}, ${process.platform} ${process.arch}, ${os.cpus().length} cores`,
  cache: `index open, ${WARM_UP} requests of each kind before the timed ones`,
  sizes: [],
};
console.log(
  `# Load test\n\nRevision ${report.revision}. ${report.runtime}. Cache: ${report.cache}.`,
);
for (const pages of sizes) {
  const size = await measure(pages);
  report.sizes.push(size);
  console.log(
    `\n## ${size.pages} pages in ${size.bundles} bundle${size.bundles === 1 ? "" : "s"}\n\n` +
      `First answer after ${size.firstAnswerMs} ms, rebuild ${size.rebuildMs} ms, first answer after a restart ${size.restartMs} ms` +
      `${size.peakMemoryMb ? `, peak memory ${size.peakMemoryMb} MB` : ""}.\n\n` +
      "| Request | Query | Results | Runs | Median ms | 95th percentile ms | Longest ms |\n" +
      "| --- | --- | ---: | ---: | ---: | ---: | ---: |\n" +
      size.results
        .map(
          (r) =>
            `| ${r.name} | ${r.query ?? ""} | ${r.results ?? ""} | ${r.runs} | ${r.median} | ${r.p95} | ${r.longest} |`,
        )
        .join("\n"),
  );
}
if (options.out) {
  fs.writeFileSync(
    path.resolve(process.env.INIT_CWD || process.cwd(), options.out),
    `${JSON.stringify(report, null, 2)}\n`,
  );
}
