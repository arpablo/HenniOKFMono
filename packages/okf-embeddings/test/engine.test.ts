import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { expect, it } from "vitest";
import { ENGINE } from "@okfmono/okf-embeddings/engine";

it("names the version of the library that is installed", () => {
  let dir = path.dirname(createRequire(import.meta.url).resolve(ENGINE.package));
  while (!fs.existsSync(path.join(dir, "package.json"))) dir = path.dirname(dir);
  const installed = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  expect(installed.name).toBe(ENGINE.package);
  expect(installed.version).toBe(ENGINE.version);
});
