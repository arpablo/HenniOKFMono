import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { buildIndex } from "@okfmono/okf-index/build";
import { listBundles } from "@okfmono/okf-index/read";
import { configureScope } from "@okfmono/okf-index/scope";
import {
  VISIBILITY_FILE,
  VisibilityRejected,
  asLibrary,
  asVisitor,
  configureVisibility,
  installAudience,
  levelIn,
  readVisibility,
  roleSees,
  scopeOf,
  setVisibility,
  settleVisibility,
  visibilityKey,
} from "../src/bundle-visibility";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** Which bundles guests, users, agents and admins see, as the admin set it. */

const OPEN = "okf-acme-retail";
const CLOSED = "okf-appendix-a";
const dirOf = (name: string) => `local/${name}`;

const account = (role: SignedIn["role"]): SignedIn => ({
  id: role,
  name: role,
  username: role,
  role,
  via: "session",
});

let data = "";
beforeEach(() => {
  data = tempDir("visibility");
  configureVisibility(data);
});
afterEach(() => {
  configureVisibility(null);
  configureScope(null);
});

describe("the levels", () => {
  it("let users and agents see alike, and the admin everything", () => {
    for (const level of ["everyone", "signed-in", "admin"] as const) {
      expect(roleSees("user", level)).toBe(roleSees("agent", level));
      expect(roleSees("admin", level)).toBe(true);
    }
    expect(roleSees(null, "everyone")).toBe(true);
    expect(roleSees(null, "signed-in")).toBe(false);
    expect(roleSees("user", "signed-in")).toBe(true);
    expect(roleSees("user", "admin")).toBe(false);
  });
});

describe("the file", () => {
  it("leaves every bundle with the admins while it is missing or broken", () => {
    const open = { directory: dirOf(OPEN) } as never;
    expect(readVisibility().size).toBe(0);
    expect(scopeOf(null)?.(open)).toBe(false);
    expect(scopeOf("user")?.(open)).toBe(false);
    expect(scopeOf("admin")).toBeNull();
    fs.writeFileSync(path.join(data, VISIBILITY_FILE), "{ no json");
    expect(readVisibility().size).toBe(0);
    expect(scopeOf(null)?.(open)).toBe(false);
  });

  it("shows every bundle without a data directory", () => {
    configureVisibility(null);
    expect(scopeOf(null)).toBeNull();
  });

  it("keeps every level by the hash of the directory, `everyone` too", () => {
    const key = visibilityKey(dirOf(CLOSED));
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(levelIn(readVisibility(), dirOf(CLOSED))).toBe("admin");
    setVisibility(new Map([[key, "signed-in"]]));
    const text = fs.readFileSync(path.join(data, VISIBILITY_FILE), "utf8");
    expect(text).not.toContain(CLOSED);
    expect(JSON.parse(text).version).toBe(2);
    expect(readVisibility()).toEqual(new Map([[key, "signed-in"]]));
    setVisibility(new Map([[key, "everyone"]]));
    expect(readVisibility()).toEqual(new Map([[key, "everyone"]]));
    setVisibility(new Map([[key, "admin"]]));
    expect(levelIn(readVisibility(), dirOf(CLOSED))).toBe("admin");
  });

  it("refuses a key that is no hash and a level that does not exist", () => {
    expect(() => setVisibility(new Map([["../x", "admin"]]))).toThrow(VisibilityRejected);
    expect(() => setVisibility(new Map([[visibilityKey("x"), "friends" as "admin"]]))).toThrow(
      VisibilityRejected,
    );
    expect(readVisibility().size).toBe(0);
  });
});

describe("settling a file from before `admin` was the default", () => {
  const file = () => path.join(data, VISIBILITY_FILE);
  const dirs = [dirOf(OPEN), dirOf(CLOSED)];

  it("keeps the bundles of a file of version 1 visible as they were", () => {
    const closed = visibilityKey(dirOf(CLOSED));
    fs.writeFileSync(file(), JSON.stringify({ bundles: { [closed]: "signed-in" } }));
    // Until it is settled, what it does not name is seen by everyone.
    expect(scopeOf(null)?.({ directory: dirOf(OPEN) } as never)).toBe(true);
    settleVisibility(dirs, false);
    expect(readVisibility()).toEqual(
      new Map([
        [visibilityKey(dirOf(OPEN)), "everyone"],
        [closed, "signed-in"],
      ]),
    );
    // A bundle that comes later stays with the admins.
    expect(levelIn(readVisibility(), "local/new")).toBe("admin");
  });

  it("keeps the bundles of an earlier installation without a file visible", () => {
    settleVisibility(dirs, true);
    expect([...readVisibility().values()]).toEqual(["everyone", "everyone"]);
  });

  it("leaves the bundles of a new installation with the admins, once", () => {
    settleVisibility(dirs, false);
    expect(readVisibility().size).toBe(0);
    expect(JSON.parse(fs.readFileSync(file(), "utf8")).version).toBe(2);
    // Settled: a later start with an earlier library changes nothing.
    settleVisibility(dirs, true);
    expect(readVisibility().size).toBe(0);
  });
});

describe("the scope of a request", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("visibility-index");
    restore = setIndex(dir);
    buildIndex(
      [OPEN, CLOSED].map((name) => ({
        name,
        directory: dirOf(name),
        root: path.join(FIXTURES, name),
        source: "",
        location: name,
        commit: null,
        rank: 0,
      })),
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const seen = () =>
    listBundles()
      .map((b) => b.slug)
      .sort();

  it("shows each role what its level allows, and a guest outside of a request", () => {
    installAudience();
    // Not yet released, a bundle is the admins' only.
    expect(asVisitor(null, seen)).toEqual([]);
    expect(asVisitor(account("user"), seen)).toEqual([]);
    expect(asVisitor(account("admin"), seen)).toEqual([OPEN, CLOSED].sort());
    setVisibility(
      new Map([
        [visibilityKey(dirOf(OPEN)), "everyone"],
        [visibilityKey(dirOf(CLOSED)), "signed-in"],
      ]),
    );
    expect(asVisitor(null, seen)).toEqual([OPEN]);
    expect(asVisitor(account("user"), seen)).toEqual([OPEN, CLOSED].sort());
    expect(asVisitor(account("agent"), seen)).toEqual([OPEN, CLOSED].sort());
    // Whatever reads outside of a request sees what a guest sees.
    expect(seen()).toEqual([OPEN]);

    setVisibility(new Map([[visibilityKey(dirOf(CLOSED)), "admin"]]));
    expect(asVisitor(account("user"), seen)).toEqual([OPEN]);
    expect(asVisitor(account("agent"), seen)).toEqual([OPEN]);
    expect(asVisitor(account("admin"), seen)).toEqual([OPEN, CLOSED].sort());
    expect(asLibrary(seen)).toEqual([OPEN, CLOSED].sort());
  });
});
