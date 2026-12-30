import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { afterEach, expect, it } from "vitest";
import { checkRepeated, checkSources } from "@okfmono/okf-producer/check";
import { parseServiceList } from "@okfmono/okf-sources/service-list";
import { cleanUp, tempDir, writeFiles } from "../test-support/helpers";

/**
 * The service and the converter that `manuals/developer-handbook/converters`
 * teaches, and the table of the documentation, put together from the code the
 * pages quote and run in processes of their own. A reader who copies them gets a bundle without a finding.
 */

const REPOSITORY = fileURLToPath(new URL("..", import.meta.url));
const GUIDE = path.join(REPOSITORY, "manuals/developer-handbook/converters");
const ADMIN_GUIDE = path.join(REPOSITORY, "manuals/okf-viewer-documentation/converters");

const running: ChildProcess[] = [];
afterEach(async () => {
  // Windows removes no directory in which a process still runs.
  await Promise.all(
    running.splice(0).map((child) => {
      if (child.exitCode !== null || child.signalCode !== null) return;
      const ended = once(child, "exit");
      child.kill();
      return ended;
    }),
  );
  cleanUp();
});

/** The environment of a reader's terminal, without what npm adds to that of the tests. */
function terminal(more: Record<string, string> = {}): NodeJS.ProcessEnv {
  const env = { ...process.env, ...more };
  delete env.INIT_CWD;
  return env;
}

/** The blocks of one language on a page, in their order. */
function blocks(page: string, language: string, guide = GUIDE): string[] {
  const text = fs.readFileSync(path.join(guide, page), "utf8").replaceAll("\r\n", "\n");
  const found = text.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\`$`, "gm"));
  return [...found].map((match) => match[1]!);
}

/** Starts a program and gives the first address it prints. */
function addressOf(
  args: string[],
  cwd: string,
  env: Record<string, string> = {},
): Promise<string> {
  const child = spawn(process.execPath, args, { cwd, env: terminal(env) });
  running.push(child);
  return new Promise((resolve, reject) => {
    let output = "";
    const read = (chunk: Buffer) => {
      output += chunk;
      const address = /http:\/\/127\.0\.0\.1:\d+\/[\w/]+(?=\W)/.exec(output);
      if (address) resolve(address[0]);
    };
    child.stdout!.on("data", read);
    child.stderr!.on("data", read);
    child.on("exit", () => reject(new Error(output)));
  });
}

/** What the viewer reads from a service, and everything wrong with it. */
async function readService(url: string) {
  const source = { kind: "service" as const, id: "guide", url };
  const { bundles, problems } = await checkSources([source]);
  return {
    pages: bundles.map((b) => `${b.title}: ${b.pages}`),
    wrong: [
      ...bundles.flatMap((b) => b.findings),
      ...problems,
      ...(await checkRepeated(source)),
    ],
  };
}

it("the service of the guide delivers its bundle, and a change gives a new version", async () => {
  const directory = tempDir("guide-service");
  const [index, lathe] = blocks("write-a-service.md", "markdown");
  const [service] = blocks("write-a-service.md", "js");
  writeFiles(directory, {
    "notes/index.md": index!,
    "notes/lathe.md": lathe!,
    "service.mjs": service!,
  });
  const open = await addressOf(["service.mjs"], directory, { PORT: "0", NOTES_TOKEN: "" });
  expect(await readService(open)).toEqual({ pages: ["Workshop notes: 2"], wrong: [] });

  const url = await addressOf(["service.mjs"], directory, { PORT: "0", NOTES_TOKEN: "t" });
  expect((await fetch(url)).status).toBe(401);

  const headers = { authorization: "Bearer t" };
  const version = async () =>
    parseServiceList(await (await fetch(url, { headers })).text(), new URL(url)).bundles[0]!
      .version;
  const before = await version();
  expect(await version()).toBe(before);
  const outside = new URL("/workshop/content/..%2F..%2Fservice.mjs", url);
  expect((await fetch(outside, { headers })).status).toBe(404);
  fs.appendFileSync(path.join(directory, "notes/lathe.md"), "\nSwitch it off at the end.\n");
  expect(await version()).not.toBe(before);
});

it("the example lists of the reference keep the rules", () => {
  const [list, files] = blocks("the-interface.md", "json");
  const parsed = parseServiceList(list!, new URL("https://example.org/okf/bundles"));
  expect(parsed.bundles.map((b) => b.format)).toEqual(["directory", "zip"]);
  expect(JSON.parse(files!).files).toHaveLength(2);
});

it("the converter of the guide writes and serves the glossary", async () => {
  const clone = tempDir("guide-converter");
  // The packages are found as in the clone the page speaks of.
  fs.symlinkSync(
    path.join(REPOSITORY, "node_modules"),
    path.join(clone, "node_modules"),
    "junction",
  );
  writeFiles(clone, {
    "package.json": "{}",
    "terms/terms.csv": `${blocks("write-a-converter.md", "csv")[0]!}No meaning\n`,
    "apps/glossary/main.mts": blocks("write-a-converter.md", "ts")[0]!,
  });
  const publish = () =>
    spawnSync(
      process.execPath,
      ["apps/glossary/main.mts", "publish", "--source", "terms", "--target", "out"],
      { cwd: clone, encoding: "utf8", env: terminal() },
    );
  const first = publish();
  expect(first.stderr + first.stdout).toContain('left out the row "No meaning"');
  expect(first.status).toBe(0);
  expect(fs.readFileSync(path.join(clone, "out/index.md"), "utf8")).toContain(
    "* [Chuck](chuck.md)\n* [Tailstock](tailstock.md)",
  );
  const second = publish();
  expect(second.stdout + second.stderr).toContain("Nothing changed.");

  const url = await addressOf(
    ["apps/glossary/main.mts", "serve", "--source", "terms", "--port", "0"],
    clone,
  );
  expect(await readService(url)).toEqual({ pages: ["Glossary: 3"], wrong: [] });
});

it("the recipes of the guide pass the tests the guide gives them", { timeout: 60_000 }, () => {
  const clone = tempDir("guide-recipes");
  fs.symlinkSync(
    path.join(REPOSITORY, "node_modules"),
    path.join(clone, "node_modules"),
    "junction",
  );
  const [bread, butter] = blocks("better-pages.md", "json");
  const [converter, main] = blocks("better-pages.md", "ts");
  writeFiles(clone, {
    "package.json": "{}",
    "apps/recipes/example/bread.json": bread!,
    "apps/recipes/example/butter.json": butter!,
    "apps/recipes/example/pictures/bread.svg": blocks("better-pages.md", "svg")[0]!,
    "apps/recipes/converter.mts": converter!,
    "apps/recipes/main.mts": main!,
    "apps/recipes/test/recipes.test.ts": blocks("test-a-converter.md", "ts")[0]!,
  });
  const run = (...args: string[]) => {
    const done = spawnSync(process.execPath, args, {
      cwd: clone,
      encoding: "utf8",
      env: terminal(),
    });
    // Vitest writes colours on a CI server, also into a pipe.
    const output = stripVTControlCharacters(done.stdout + done.stderr);
    return { status: done.status, output };
  };
  const published = run(
    "apps/recipes/main.mts",
    ...["publish", "--source", "apps/recipes/example", "--target", "out"],
  );
  expect(published.output).toContain('"Radishes" is no recipe and stays text');
  expect(published.output).toContain("0 errors, 0 warnings, 0 info");
  expect(published.status).toBe(0);
  const vitest = path.join(REPOSITORY, "node_modules/vitest/vitest.mjs");
  const tested = run(vitest, "run", "apps/recipes");
  expect(tested.status, tested.output).toBe(0);
  expect(tested.output).toMatch(/Tests\s+3 passed/);
});

it("the table of the guide becomes a bundle with its configuration", async () => {
  const directory = tempDir("guide-table");
  writeFiles(directory, {
    "list/software.csv": blocks("csv-table.md", "csv", ADMIN_GUIDE)[0]!,
    "list/csv-okf.json": blocks("csv-table.md", "json", ADMIN_GUIDE)[0]!,
  });
  const run = spawnSync(
    process.execPath,
    [
      path.join(REPOSITORY, "apps/csv-okf/src/main.ts"),
      ...["publish", "--source", "list", "--target", "out"],
    ],
    { cwd: directory, encoding: "utf8", env: terminal() },
  );
  // The row for Zoom changed after its review.
  expect(run.stdout).toContain("0 errors, 0 warnings, 1 info");
  expect(run.stdout).toMatch(/communication\/zoom\.md +verification-outdated/);
  expect(run.status).toBe(0);
  const skype = fs.readFileSync(path.join(directory, "out/communication/skype.md"), "utf8");
  expect(skype).toContain("status: deprecated\nsuperseded_by: zoom.md\n");
  expect(skype).toContain("human:anna.miller");
});
