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
  defaultLevel,
  holdBack,
  installAudience,
  isStrict,
  levelIn,
  readVisibility,
  roleSees,
  scopeOf,
  setVisibility,
  settleVisibility,
  visibilityKey,
  visibilityStrict,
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

describe("the default level", () => {
  it("is `everyone`, and `admin` only when the installation is strict", () => {
    expect(visibilityStrict()).toBe(false);
    expect(defaultLevel()).toBe("everyone");
    configureVisibility(data, { strict: true });
    expect(visibilityStrict()).toBe(true);
    expect(defaultLevel()).toBe("admin");
    configureVisibility(null, { strict: true });
    expect(visibilityStrict()).toBe(false);
  });

  it("is strict for `OKF_VISIBILITY_STRICT=true` only", () => {
    for (const value of ["true", "TRUE", " true "]) expect(isStrict(value)).toBe(true);
    for (const value of [undefined, null, "", "false", "1", "yes"])
      expect(isStrict(value)).toBe(false);
  });
});

describe("the file", () => {
  const open = { directory: dirOf(OPEN) } as never;

  it("shows every bundle to everyone while it is missing", () => {
    expect(readVisibility().size).toBe(0);
    expect(scopeOf(null)?.(open)).toBe(true);
    expect(scopeOf("user")?.(open)).toBe(true);
    expect(scopeOf("admin")).toBeNull();
  });

  it("leaves every bundle with the admins while it is missing, when strict", () => {
    configureVisibility(data, { strict: true });
    expect(scopeOf(null)?.(open)).toBe(false);
    expect(scopeOf("user")?.(open)).toBe(false);
    expect(scopeOf("admin")).toBeNull();
  });

  it("leaves every bundle with the admins while it is broken, strict or not", () => {
    fs.writeFileSync(path.join(data, VISIBILITY_FILE), "{ no json");
    expect(readVisibility().size).toBe(0);
    expect(scopeOf(null)?.(open)).toBe(false);
    expect(scopeOf("user")?.(open)).toBe(false);
    configureVisibility(data, { strict: true });
    expect(scopeOf(null)?.(open)).toBe(false);
  });

  it("shows every bundle without a data directory", () => {
    configureVisibility(null);
    expect(scopeOf(null)).toBeNull();
  });

  it("keeps every level by the hash of the directory, `everyone` too", () => {
    const key = visibilityKey(dirOf(CLOSED));
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(levelIn(readVisibility(), dirOf(CLOSED))).toBe("everyone");
    setVisibility(new Map([[key, "signed-in"]]));
    const text = fs.readFileSync(path.join(data, VISIBILITY_FILE), "utf8");
    expect(text).not.toContain(CLOSED);
    expect(JSON.parse(text).version).toBe(2);
    expect(readVisibility()).toEqual(new Map([[key, "signed-in"]]));
    setVisibility(new Map([[key, "everyone"]]));
    expect(readVisibility()).toEqual(new Map([[key, "everyone"]]));
    setVisibility(new Map([[key, "admin"]]));
    expect(levelIn(readVisibility(), dirOf(CLOSED))).toBe("admin");
    // A bundle the admin has set keeps its level, strict or not.
    configureVisibility(data, { strict: true });
    setVisibility(new Map([[key, "everyone"]]));
    expect(levelIn(readVisibility(), dirOf(CLOSED))).toBe("everyone");
    expect(levelIn(readVisibility(), dirOf(OPEN))).toBe("admin");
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
    // A bundle that comes later has the default level.
    expect(levelIn(readVisibility(), "local/new")).toBe("everyone");
    configureVisibility(data, { strict: true });
    expect(levelIn(readVisibility(), "local/new")).toBe("admin");
  });

  it("keeps the bundles of an earlier installation without a file visible", () => {
    settleVisibility(dirs, true);
    expect([...readVisibility().values()]).toEqual(["everyone", "everyone"]);
  });

  it("leaves the bundles of a new installation at the default level, once", () => {
    settleVisibility(dirs, false);
    expect(readVisibility().size).toBe(0);
    expect(JSON.parse(fs.readFileSync(file(), "utf8")).version).toBe(2);
    // Settled: a later start with an earlier library changes nothing.
    settleVisibility(dirs, true);
    expect(readVisibility().size).toBe(0);
  });
});

describe("holding a bundle back", () => {
  const file = () => path.join(data, VISIBILITY_FILE);
  const seenBy = (directory: string) => scopeOf(null)!({ directory } as never);

  it("leaves a new bundle with the admins, and a level that was set as it is", () => {
    settleVisibility([], false);
    setVisibility(new Map([[visibilityKey("notes/open"), "everyone"]]));
    // A request that began before the bundle arrived does not see it either.
    const before = scopeOf(null)!;
    holdBack(["notes/open", "notes/new"]);
    expect(before({ directory: "notes/new" } as never)).toBe(false);
    expect(seenBy("notes/new")).toBe(false);
    expect(seenBy("notes/open")).toBe(true);
    expect(levelIn(readVisibility(), "notes/new")).toBe("admin");
    // It stands in the file, so it also holds after a restart, until it is released.
    configureVisibility(data);
    expect(seenBy("notes/new")).toBe(false);
    setVisibility(new Map([[visibilityKey("notes/new"), "everyone"]]));
    holdBack(["notes/open", "notes/new"]);
    expect(seenBy("notes/new")).toBe(true);
  });

  it("holds while the file is settled, and does not overwrite a broken one", () => {
    holdBack(["notes/new"]);
    expect(fs.existsSync(file())).toBe(false);
    expect(seenBy("notes/new")).toBe(false);
    settleVisibility(["local/old", "notes/new"], true);
    expect(levelIn(readVisibility(), "local/old")).toBe("everyone");
    expect(levelIn(readVisibility(), "notes/new")).toBe("admin");
    fs.writeFileSync(file(), "{");
    holdBack(["notes/other"]);
    expect(fs.readFileSync(file(), "utf8")).toBe("{");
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

  it("shows every bundle to everyone until the admin hides it", () => {
    installAudience();
    expect(asVisitor(null, seen)).toEqual([OPEN, CLOSED].sort());
    expect(asVisitor(account("user"), seen)).toEqual([OPEN, CLOSED].sort());
    setVisibility(new Map([[visibilityKey(dirOf(CLOSED)), "admin"]]));
    expect(asVisitor(null, seen)).toEqual([OPEN]);
    expect(asVisitor(account("agent"), seen)).toEqual([OPEN]);
    expect(asVisitor(account("admin"), seen)).toEqual([OPEN, CLOSED].sort());
  });

  it("shows each role what its level allows, and a guest outside of a request", () => {
    configureVisibility(data, { strict: true });
    installAudience();
    // Strict, a bundle not yet released is the admins' only.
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
