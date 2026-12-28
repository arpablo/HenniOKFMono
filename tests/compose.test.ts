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

type Service = {
  profiles?: string[];
  ports?: string[];
  command?: string[];
  environment: Record<string, unknown>;
  volumes?: (string | Record<string, unknown>)[];
};
type Compose = { services: { viewer: Service } & Record<string, Service> };
const environment = (text: string) => (yaml.load(text) as Compose).services.viewer.environment;

/** The Compose file with every commented option switched on. */
const switchedOn = (text: string) => text.replace(/^( {6})# ([A-Z][A-Z_]*: ")/gm, "$1$2");

/** The list of options, which is the same in both files. */
const options = (text: string) =>
  /^ *# --- Options of the viewer[^]*?^ *# --- End of the options.*$/m.exec(text)?.[0];

/** The variables of the first table of the page "Settings". */
function documented(): string[] {
  const page = read("manuals/okf-viewer-documentation/reference/settings.md");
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

describe("the converters in the Compose files", () => {
  const converters = (file: string) => {
    const { obsidian, csv } = (yaml.load(read(file)) as Compose).services;
    return { obsidian, csv };
  };

  it("are the same in both files, but for the network of the VPS", () => {
    const [local, vps] = FILES.map((file) =>
      Object.values(converters(file)).map((service) => ({ ...service, networks: undefined })),
    );
    expect(local).toEqual(vps);
  });

  it.each(FILES)("%s starts them only when asked, read only and without a port", (file) => {
    for (const [name, service] of Object.entries(converters(file))) {
      expect(service.profiles).toEqual([name]);
      expect(service.ports).toBeUndefined();
      expect(service.volumes).toEqual([
        expect.objectContaining({ read_only: true, target: "/source" }),
      ]);
      // A variable that must be set would stop those who use no converter.
      expect(JSON.stringify(service)).not.toMatch(/\$\{\w+:?\?/);
    }
  });

  it("have every variable the guide names, and the guide has all of theirs", () => {
    const guide = read("manuals/okf-viewer-documentation/converters/converters-in-docker.md");
    const table = /# All settings\n([^]*?)\n# /.exec(guide)?.[1] ?? "";
    const named = [...table.matchAll(/`([A-Z_]+)`/g)].map((m) => m[1]!);
    const used = [...JSON.stringify(converters(FILES[0]!)).matchAll(/\$\{(\w+)/g)];
    expect(new Set(named)).toEqual(new Set([...used.map((m) => m[1]!), "COMPOSE_PROFILES"]));
    // The services the guide lets a reader add are valid, each with its token.
    for (const [, block] of guide.matchAll(/```yaml\n([^]*?)```/g)) {
      for (const service of Object.values((yaml.load(block!) as Compose).services)) {
        expect(service.command).toContain("--host=0.0.0.0");
        expect(service.environment).toHaveProperty("OKF_PRODUCER_TOKEN");
      }
    }
  });

  it("have every variable in both templates of .env", () => {
    const used = new Set(
      [...JSON.stringify(converters(FILES[0]!)).matchAll(/\$\{(\w+)/g)].map((m) => m[1]!),
    );
    expect(used.size).toBeGreaterThan(6);
    for (const template of ["docker/local.env.example", "docker/vps.env.example"]) {
      const text = read(template);
      for (const name of used) expect(text, template).toContain(`# ${name}=`);
    }
  });
});
