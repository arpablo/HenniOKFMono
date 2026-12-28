---
type: Tutorial
title: Test a converter
description: Three tests that every converter should have, the check of the running service, and a list to go through before others use it.
tags: [tutorial, converters, tests]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# Why it is worth it

A mistake in a page is easy to see. A mistake in a version is not. The viewer
then fetches without end, or never again. Three short tests find most of both.

# The three tests

Save this as `apps/recipes/test/recipes.test.ts`. It uses the converter and
the example of [Make better pages](better-pages.md).

```ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { checkSources } from "@okfmono/okf-producer/check";
import { produce } from "@okfmono/okf-producer/produce";
import { publish } from "@okfmono/okf-producer/publish";
import { openSource } from "@okfmono/okf-producer/source";
import { recipes } from "../converter.mts";

const EXAMPLE = path.join(import.meta.dirname, "../example");
let work: string;
beforeAll(() => (work = fs.mkdtempSync(path.join(os.tmpdir(), "recipes-"))));
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

const convert = async (source: string) =>
  produce(recipes, await openSource({ source, cache: path.join(work, "cache") }));

it("makes a bundle without a finding", async () => {
  const { bundles, messages } = await convert(EXAMPLE);
  const target = path.join(work, "bundle");
  await publish(recipes, bundles, { target });
  const checked = await checkSources([
    { id: "recipes", kind: "directory", directory: target, layout: "bundle" },
  ]);
  expect(checked.bundles[0]!.findings).toEqual([]);
  expect(messages.map((m) => m.text)).toEqual(['"Radishes" is no recipe and stays text']);
  const bread = fs.readFileSync(path.join(target, "baking/rye-bread.md"), "utf8");
  expect(bread).toContain("[Herb butter](../spreads/herb-butter.md)");
  expect(bread).toContain("human:anna.miller");
});

it("gives the same version for the same source", async () => {
  const [first, second] = [await convert(EXAMPLE), await convert(EXAMPLE)];
  expect(second.bundles[0]!.version).toBe(first.bundles[0]!.version);
});

it("stops at a broken file, so that a viewer keeps its last state", async () => {
  const source = path.join(work, "broken");
  fs.mkdirSync(source);
  fs.writeFileSync(path.join(source, "soup.json"), "{");
  await expect(convert(source)).rejects.toThrow("soup.json is no valid JSON.");
});
```

Run it in the root of the clone.

```bash
npx vitest run apps/recipes
```

| Test | What it finds |
| --- | --- |
| no finding | broken links, missing titles, dates in the wrong form. It checks as the viewer does |
| the same version | the current time, a random value or an order that changes |
| stops at a broken file | a page that disappears without a word |

Add a test for each strange thing you meet in real data. Good candidates are
an empty cell, two entries with the same name, an umlaut, a file name with a space
and a link to something that is missing.

# Try it as a viewer reads it

Start the converter as a service, and let the check read it from a second
terminal.

```bash
node apps/recipes/main.mts serve --source apps/recipes/example
```

```bash
npm run check-source -- http://127.0.0.1:3390/okf/bundles
```

It fetches everything twice and compares versions and contents. At the end you
want to read "Two fetches gave the same versions and contents."

Then look at the pages with your own eyes. Publish into an empty folder and open
it with `npm run viewer -- <folder>`.

# Before others use it

- [ ] The same source gives the same version, also on another computer.
- [ ] A page keeps its address when its text changes.
- [ ] Every loss is reported with the name of the file.
- [ ] A broken source stops the run and never gives an empty bundle.
- [ ] Nothing private is in the bundle, also not in keys with `x-`.
- [ ] The source is not changed.
- [ ] `version` of the converter is raised when its pages change.
- [ ] A short text says what goes along, what stays out and what the address of
  a page is made from. An admin asks exactly
  these questions, as the page "Connect a converter" of the bundle
  **OKF Viewer Documentation** advises.
