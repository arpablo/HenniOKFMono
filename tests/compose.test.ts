import fs from "node:fs";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

/**
 * docker/compose.local.yml and docker/compose.vps.yml show every variable of
 * the viewer, the optional ones commented out, with the same list in both.
 * The variables are those the manual names on its page "Settings".
 */

const read = (file: string) =>
  fs.readFileSync(fileURLToPath(new URL(`../${file}`, import.meta.url)), "utf8");

const FILES = ["docker/compose.local.yml", "docker/compose.vps.yml"];

type Compose = { services: { viewer: { environment: Record<string, unknown> } } };
const environment = (text: string) => (yaml.load(text) as Compose).services.viewer.environment;

/** The Compose file with every commented option switched on. */
const switchedOn = (text: string) => text.replace(/^( {6})# ([A-Z][A-Z_]*: ")/gm, "$1$2");

/** The list of options, which is the same in both files. */
const options = (text: string) =>
  /^ *# --- Options of the viewer[^]*?^ *# --- End of the options.*$/m.exec(text)?.[0];

/** The variables of the first table of the page "Settings". */
function documented(): string[] {
  const page = read("manuals/okf-viewer-documentation/getting-started/settings.md");
  const section = /# The variables of the viewer\n([^]*?)\n# /.exec(page)?.[1] ?? "";
  const cells = section.split("\n").flatMap((line) => /^\| (`[^|]*) \|/.exec(line)?.[1] ?? []);
  return cells.flatMap((cell) => [...cell.matchAll(/`([A-Z_]+)(\.\.\.)?`/g)].map((m) => m[1]!));
}

describe("the options in the Compose files", () => {
  it("are the same list in both files", () => {
    const [local, vps] = FILES.map((file) => options(read(file)));
    expect(local).toBeTruthy();
    expect(local).toBe(vps);
  });

  it.each(FILES)("%s shows every variable of the page Settings", (file) => {
    const names = documented();
    expect(names.length).toBeGreaterThan(25);
    const shown = Object.keys(environment(switchedOn(read(file))));
    // OKF_SOURCE_... stands for the token of any Git source.
    const missing = names.filter((name) =>
      name.endsWith("_") ? !shown.some((s) => s.startsWith(name)) : !shown.includes(name),
    );
    expect(missing).toEqual([]);
  });

  it.each(FILES)("%s stays valid with every option on, each a text", (file) => {
    // Compose refuses a bare true in an environment.
    for (const value of Object.values(environment(switchedOn(read(file)))))
      expect(typeof value).toBe("string");
  });

  it.each(FILES)("%s switches no option on by itself", (file) => {
    expect(Object.keys(environment(read(file))).sort()).toEqual([
      "OKF_DATA",
      "OKF_LIBRARY",
      "OKF_SETUP_TOKEN",
      "OKF_URL",
    ]);
  });
});
