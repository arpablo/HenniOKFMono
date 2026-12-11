import fs from "node:fs";
import path from "node:path";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { accountsDb, identify } from "@okfmono/okf-accounts/users";
import { adoptPlaces } from "@okfmono/okf-comments/adopt";
import {
  commentsOnCopies,
  createComment,
  listComments,
  pageOfComments,
} from "@okfmono/okf-comments/comments";
import { configurePlaces } from "@okfmono/okf-comments/places";
import { ownRatings, pageRating, rate } from "@okfmono/okf-comments/ratings";
import { getBundle } from "@okfmono/okf-index/read";
import { identityPlaces } from "@okfmono/okf-next/instance";
import { currentLibrary, resetLibrary } from "../src/lib/library";
import {
  cleanUp,
  setAccounts,
  signInAs,
  tempDir,
  writeFiles,
} from "../../../test-support/helpers";

/**
 * Comments and ratings hang on the lasting identity of a page: when two
 * bundles of the same name exchange their places in the list of sources,
 * and with them their slugs, each record stays with its bundle. Records
 * written before, on the address, are given the identity where it is
 * clear. No bundle is changed.
 */

const env = { ...process.env };
let forget: () => void = () => {};
afterEach(() => {
  process.env = { ...env };
  vi.restoreAllMocks();
  forget();
  forget = () => {};
  configurePlaces(null);
  resetLibrary();
});
afterAll(() => cleanUp());

const BUNDLE = (title: string) => ({
  "notes/index.md": `---\nokf_version: "0.3"\ntitle: ${title}\n---\n\n* [One](one.md)\n`,
  "notes/one.md": `---\ntype: Note\ntitle: One of ${title}\n---\n\nText of ${title}.\n`,
});

/** Two sources, each with a bundle named notes; `order` gives their order. */
function twins(dir: string, order: string[]) {
  const sources = order.map((id) => ({
    id,
    kind: "directory",
    directory: path.join(dir, id),
    layout: "collection",
  }));
  fs.writeFileSync(path.join(dir, "data", "library.json"), JSON.stringify({ sources }));
}

async function setUp() {
  const dir = tempDir("places");
  writeFiles(path.join(dir, "red"), BUNDLE("Red"));
  writeFiles(path.join(dir, "blue"), BUNDLE("Blue"));
  fs.mkdirSync(path.join(dir, "data"));
  twins(dir, ["red", "blue"]);
  process.env.OKF_DATA = path.join(dir, "data");
  process.env.OKF_REFRESH_SECONDS = "5";
  forget = await setAccounts(path.join(dir, "data", "users"));
  configurePlaces(identityPlaces);
  const admin = (await identify(new Headers(await signInAs("admin", "root"))))!;
  return { dir, admin };
}

/** Exchanges the order of the sources and reads the library again. */
async function swap(dir: string) {
  twins(dir, ["blue", "red"]);
  vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
  return currentLibrary();
}

const title = (bundle: string, route: string) =>
  route === "one" ? (getBundle(bundle)?.title ?? null) : null;

describe("comments and ratings on the lasting identity of a page", () => {
  it("stay with their bundle when the slugs of two of the same name change", async () => {
    const { dir, admin } = await setUp();
    const first = await currentLibrary();
    expect(first.bundles.map((b) => [b.slug, b.title]).sort()).toEqual([
      ["notes", "Red"],
      ["notes-blue", "Blue"],
    ]);
    await createComment(admin, { bundle: "notes-blue", route: "one", text: "On blue" }, title);
    await rate(admin, { bundle: "notes-blue", route: "one", title: "One of Blue" }, 5);

    const second = await swap(dir);
    expect(second.bundles.map((b) => [b.slug, b.title]).sort()).toEqual([
      ["notes", "Blue"],
      ["notes-red", "Red"],
    ]);
    // Blue is "notes" now: its comment and rating went along.
    const [moved] = await listComments(admin);
    expect(moved).toMatchObject({ bundle: "notes", route: "one", text: "On blue" });
    expect(await listComments(admin, { page: { bundle: "notes-red", route: "one" } })).toEqual(
      [],
    );
    expect(
      (await pageOfComments(admin, { bundles: ["notes"] }, { limit: 5, offset: 0 })).total,
    ).toBe(1);
    expect((await pageRating(admin, "notes", "one")).stars).toBe(5);
    expect((await pageRating(admin, "notes-red", "one")).stars).toBeNull();
    expect((await ownRatings(admin)).map((r) => [r.bundle, r.title])).toEqual([
      ["notes", "One of Blue"],
    ]);
    // No bundle was changed.
    expect(fs.readFileSync(path.join(dir, "blue", "notes", "one.md"), "utf8")).toBe(
      BUNDLE("Blue")["notes/one.md"],
    );
  });

  it("are given the identity of records written on the address, where it is clear", async () => {
    const { dir, admin } = await setUp();
    await currentLibrary();
    // Records as an earlier version wrote them: on the slug, and one on a bundle gone.
    await createComment(admin, { bundle: "notes", route: "one", text: "Before" }, () => "One");
    const d = await accountsDb();
    d.exec(
      "UPDATE page_comment SET bundle_ref = 'slug:' || bundle, page_ref = 'route:' || route",
    );
    d.prepare(
      `INSERT INTO page_comment (bundle, route, page_title, element, kind, excerpt, text, account,
         account_name, state, created, changed, bundle_ref, page_ref)
       VALUES ('gone', 'x', 'X', '', 'page', '', 'Lost', ?, 'Root', 'open', ?, ?, 'slug:gone', 'route:x')`,
    ).run(admin.id, new Date().toISOString(), new Date().toISOString());
    d.exec("DROP TABLE rating");
    d.exec(`CREATE TABLE rating (account TEXT NOT NULL, bundle TEXT NOT NULL, route TEXT NOT NULL,
      title TEXT NOT NULL, stars INTEGER NOT NULL, at TEXT NOT NULL,
      PRIMARY KEY (account, bundle, route))`);
    d.prepare("INSERT INTO rating VALUES (?, 'notes', 'one', 'One of Red', 4, ?)").run(
      admin.id,
      new Date().toISOString(),
    );
    // A fresh process: the tables are read anew, and the old ratings move to the new form.
    forget();
    forget = await setAccounts(path.join(dir, "data", "users"));
    // Found on the address before the adoption, too.
    expect((await pageRating(admin, "notes", "one")).stars).toBe(4);
    expect(await adoptPlaces()).toBe(2);
    const refs = (await accountsDb())
      .prepare("SELECT text, bundle_ref FROM page_comment ORDER BY id")
      .all();
    expect(refs).toEqual([
      { text: "Before", bundle_ref: "dir:red/notes" },
      { text: "Lost", bundle_ref: "slug:gone" },
    ]);
    // Now they follow their bundle.
    await swap(dir);
    expect((await pageRating(admin, "notes-red", "one")).stars).toBe(4);
    expect((await listComments(admin)).map((c) => [c.text, c.bundle])).toEqual([
      ["Lost", "gone"],
      ["Before", "notes-red"],
    ]);
  });
});

/** A bundle under the Structured Concept Profile whose page carries the concept id of "one". */
const PROFILED = (title: string, file = "one.md") => ({
  "index.md": `---\nokf_version: "0.3"\ntitle: ${title}\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n\n* [One](${file})\n`,
  [file]: `---\ntype: Note\ntitle: One\nx-okf-scp:\n  id: urn:example:one\n---\n\nThe same text.\n`,
});

describe("comments on a concept with an id (Structured Concept Profile)", () => {
  it("hang on the id, follow a page that moves, and show as a number on a copy", async () => {
    const dir = tempDir("places-scp");
    writeFiles(path.join(dir, "src", "alpha"), PROFILED("Alpha"));
    writeFiles(path.join(dir, "src", "beta"), PROFILED("Beta"));
    fs.mkdirSync(path.join(dir, "data"));
    const library = () =>
      fs.writeFileSync(
        path.join(dir, "data", "library.json"),
        JSON.stringify({
          sources: [
            {
              id: "src",
              kind: "directory",
              directory: path.join(dir, "src"),
              layout: "collection",
            },
          ],
        }),
      );
    library();
    process.env.OKF_DATA = path.join(dir, "data");
    process.env.OKF_REFRESH_SECONDS = "5";
    forget = await setAccounts(path.join(dir, "data", "users"));
    configurePlaces(identityPlaces);
    const admin = (await identify(new Headers(await signInAs("admin", "root"))))!;
    await currentLibrary();

    await createComment(
      admin,
      { bundle: "alpha", route: "one", text: "On alpha" },
      () => "One",
    );
    const refs = () =>
      accountsDb().then((d) =>
        d.prepare("SELECT bundle_ref, page_ref FROM page_comment").all(),
      );
    expect(await refs()).toEqual([
      { bundle_ref: "dir:src/alpha", page_ref: "id:urn:example:one#en" },
    ]);
    // The copy in beta says how many the other copies hold; alpha itself none.
    expect(await commentsOnCopies(admin, "beta", "one")).toEqual([
      { bundle: "alpha", route: "one", count: 1 },
    ]);
    expect(await commentsOnCopies(admin, "alpha", "one")).toEqual([]);

    // The page moves within alpha: the comment goes along.
    fs.rmSync(path.join(dir, "src", "alpha"), { recursive: true });
    writeFiles(path.join(dir, "src", "alpha"), PROFILED("Alpha", "moved.md"));
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 5001);
    await currentLibrary();
    expect((await listComments(admin)).map((c) => [c.bundle, c.route])).toEqual([
      ["alpha", "moved"],
    ]);

    // A comment written on the route before the page had an id is adopted to the id.
    const d = await accountsDb();
    d.exec("UPDATE page_comment SET page_ref = 'route:moved'");
    expect(await adoptPlaces()).toBe(1);
    expect(await refs()).toEqual([
      { bundle_ref: "dir:src/alpha", page_ref: "id:urn:example:one#en" },
    ]);
  });

  it("stay with a page whose id is lost, by the address they were last seen at", async () => {
    const dir = tempDir("places-scp-lost");
    const page = (block: string) =>
      `---\ntype: Note\ntitle: One\n${block}---\n\nThe same text.\n`;
    const alpha = (file: string | null, block = "", lang = "") => {
      fs.rmSync(path.join(dir, "src", "alpha"), { recursive: true, force: true });
      writeFiles(path.join(dir, "src", "alpha"), {
        "index.md": `---\nokf_version: "0.3"\ntitle: Alpha\nx-okf-scp:\n  profile: "0.2"\n${lang}---\n\n* [Other](other.md)\n`,
        "other.md": page(""),
        ...(file ? { [file]: page(block) } : {}),
      });
    };
    const ID = (name: string) => `x-okf-scp:\n  id: urn:example:${name}\n`;
    alpha("one.md", ID("one"));
    fs.mkdirSync(path.join(dir, "data"));
    fs.writeFileSync(
      path.join(dir, "data", "library.json"),
      JSON.stringify({
        sources: [
          {
            id: "src",
            kind: "directory",
            directory: path.join(dir, "src"),
            layout: "collection",
          },
        ],
      }),
    );
    process.env.OKF_DATA = path.join(dir, "data");
    process.env.OKF_REFRESH_SECONDS = "5";
    forget = await setAccounts(path.join(dir, "data", "users"));
    configurePlaces(identityPlaces);
    const admin = (await identify(new Headers(await signInAs("admin", "root"))))!;
    await currentLibrary();
    await createComment(admin, { bundle: "alpha", route: "one", text: "Kept" }, () => "One");
    await rate(admin, { bundle: "alpha", route: "one", title: "One" }, 4);

    const start = Date.now();
    let builds = 0;
    const rebuilt = async () => {
      vi.spyOn(Date, "now").mockReturnValue(start + ++builds * 6000);
      await currentLibrary();
      const d = await accountsDb();
      return [
        d.prepare("SELECT page_ref, route FROM page_comment").all(),
        d.prepare("SELECT page_ref, route FROM rating").all(),
      ];
    };
    const both = (page_ref: string, route: string) => [
      [{ page_ref, route }],
      [{ page_ref, route }],
    ];
    expect(await rebuilt()).toEqual(both("id:urn:example:one", "one"));

    // The bundle gets a language: the id is another identity, on the same page.
    alpha("one.md", ID("one"), "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:one#en", "one"));

    // The page moves with its id: the address beside the records follows.
    alpha("moved.md", ID("one"), "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:one#en", "moved"));

    // Its id changes where it lies now: found by that address.
    alpha("moved.md", ID("two"), "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:two#en", "moved"));
    expect((await listComments(admin)).map((c) => [c.text, c.route])).toEqual([
      ["Kept", "moved"],
    ]);
    expect((await pageRating(admin, "alpha", "moved")).stars).toBe(4);

    // The id leaves: the records hang on the route.
    alpha("moved.md", "", "  lang: en\n");
    expect(await rebuilt()).toEqual(both("route:moved", "moved"));

    // And comes back: adopted to it again.
    alpha("moved.md", ID("two"), "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:two#en", "moved"));

    // The page is gone: the records keep their id, for the day it returns elsewhere.
    alpha(null, "", "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:two#en", "moved"));
    alpha("back.md", ID("two"), "  lang: en\n");
    expect(await rebuilt()).toEqual(both("id:urn:example:two#en", "back"));
  });
});
