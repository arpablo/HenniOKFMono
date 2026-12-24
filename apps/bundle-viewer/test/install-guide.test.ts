import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { devOrigins } from "../src/lib/dev-origins";
import { installGuide } from "../src/lib/install-guide";
import { SHIPPED_LAYOUTS } from "../src/lib/shipped-layouts";

const guide = installGuide("https://docs.example.org");
const between = (from: string, to: string) =>
  guide.slice(guide.indexOf(from), guide.indexOf(to));
const questions = between("# Step 2:", "# Step 3:");
const settings = between("# Step 4:", "# Step 5:");

/** The commands of step 4, as a shell would hand them to Node.js. */
const scripts = [...settings.matchAll(/^node -e "(.*)"$/gm)].map((m) => m[1]);

describe("the questions of /install.md", () => {
  it("name no variable, so that the agent asks in plain words", () => {
    expect(questions).not.toMatch(/OKF_|PORT|\.env/);
  });

  it("have a line in the settings for every number the table names", () => {
    const asked = new Set([...questions.matchAll(/^(\d+)\. \*\*"/gm)].map((m) => m[1]));
    expect([...asked]).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    const table = between("| Question | Answer | Line |", "**The address for question 4**");
    const written = new Set([...table.matchAll(/^\| (\d+) \|/gm)].map((m) => m[1]));
    // The folder and the bundles are no settings: they stand in the commands.
    expect([...written]).toEqual([...asked].slice(2));
  });
});

describe("the looks in /install.md", () => {
  it("are the layouts of the viewer, each with its line but the default", () => {
    for (const { id, name, description } of SHIPPED_LAYOUTS) {
      expect(questions).toContain(`- ${name}. ${description.en}`);
      expect(settings.includes(`| 10 | ${name} | \`OKF_STYLE=${id}\` |`)).toBe(id !== "okf");
    }
  });
});

describe("the commands for the settings file", () => {
  let dir: string;
  let file: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "okf-install-"));
    file = path.join(dir, "apps/bundle-viewer/.env.local");
    fs.mkdirSync(path.dirname(file), { recursive: true });
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));
  const run = (script: string) =>
    execFileSync(process.execPath, ["-e", script], { cwd: dir, encoding: "utf8" });

  it("add a setup token without showing it and keep the other lines", () => {
    fs.writeFileSync(file, "# The look.\nOKF_STYLE=rhino", { mode: 0o644 });
    expect(run(scripts[0])).toBe("");
    expect(fs.readFileSync(file, "utf8")).toMatch(
      /^# The look\.\nOKF_STYLE=rhino\nOKF_SETUP_TOKEN=[\w-]{24}\n$/,
    );
    if (process.platform !== "win32") expect(fs.statSync(file).mode & 0o777).toBe(0o600);
  });

  it("name the empty lines and no value", () => {
    fs.writeFileSync(
      file,
      "# Mail.\r\nOKF_SMTP_USER=lamp\r\nOKF_SMTP_PASSWORD=\r\nOKF_SOURCE_A1=\nOKF_STYLE=okf\n",
    );
    expect(run(scripts[1]).trim().split("\n")).toEqual([
      "OKF_SMTP_PASSWORD=",
      "OKF_SOURCE_A1=",
    ]);
  });
});

describe("devOrigins", () => {
  it("names the hosts of the addresses where signing in is allowed", () => {
    expect(
      devOrigins({
        OKF_URL: "http://localhost:3382",
        OKF_TRUSTED_ORIGINS: "http://192.168.1.20:3382, http://lamp.local:3382,nonsense,",
      }),
    ).toEqual(["localhost", "192.168.1.20", "lamp.local"]);
    expect(devOrigins({})).toEqual([]);
  });
});
