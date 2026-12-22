import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { getBundle, pageByRoute } from "@okfmono/okf-index/read";
import { prepareReading } from "../src/lib/reading";
import { relatedPages } from "../src/lib/related";
import { relatedRanking } from "../src/lib/semantic";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * Which pages may stand below a page as related, and how they are listed. The
 * ranking is replaced by one that finds every page it is allowed to.
 */

vi.mock("../src/lib/semantic", () => ({ relatedRanking: vi.fn() }));

const concept = (title: string, body = "Text.", more = "", type = "Note") =>
  `---\ntype: ${type}\ntitle: ${title}\n${more}---\n\n${body}\n`;
const scp = (id: string, lang: string) =>
  `x-okf-scp:\n  id: urn:example:${id}\n  lang: ${lang}\n`;

const FILES: Record<string, string> = {
  "index.md":
    '---\nokf_version: "0.3"\ntitle: Lamp\nx-okf-scp:\n  profile: "0.2"\n---\n\n' +
    ["before", "care", "after", "bulb", "linked", "old", "map", "pflege", "schirm", "two/care"]
      .map((f) => `* [${f}](${f}.md)`)
      .join("\n") +
    "\n",
  "before.md": concept("Before"),
  "care.md": concept("Care", "See [Linked](linked.md).", scp("care", "en")),
  "after.md": concept("After"),
  "bulb.md": concept("Bulb", "Text.", "description: How to change it.\n"),
  "linked.md": concept("Linked"),
  "old.md": concept("Old", "Text.", "status: deprecated\n"),
  "map.md": concept("Map", "* [Bulb](bulb.md)", "", "OKF-Map"),
  "pflege.md": concept("Pflege", "Text.", scp("care", "de")),
  "schirm.md": concept("Schirm", "Text.", scp("shade", "de")),
  "two/care.md": concept("Care"),
};

describe("the related pages of a page", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("related");
    const root = makeBundle(FILES, "lamp");
    restore = setIndex(dir, { lamp: root });
    buildIndex(
      [
        {
          name: "lamp",
          directory: "lamp",
          root,
          source: "",
          location: "lamp",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  beforeEach(() => {
    vi.mocked(relatedRanking).mockImplementation(async (_, allowed) =>
      prepareReading(getBundle("lamp")!, pageByRoute("lamp", "care")!)
        .view.pages.filter((p) => allowed("lamp", p.pageId))
        .map((p) => ({ bundle: "lamp", pageId: p.pageId, start: 0 })),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });
  const related = (route: string) =>
    relatedPages(prepareReading(getBundle("lamp")!, pageByRoute("lamp", route)!));

  it("leave out what is linked or beside it, deprecated, a map or a translation", async () => {
    const pages = await related("care");
    expect(pages.map((p) => p.title).sort()).toEqual(["Bulb", "Care"]);
    expect(pages.find((p) => p.title === "Bulb")).toMatchObject({
      description: "How to change it.",
      path: null,
    });
    // The same title as the page read: only the path tells them apart.
    expect(pages.find((p) => p.title === "Care")!.path).toBe("two/care.md");
  });

  it("never come from another bundle", async () => {
    await related("care");
    const allowed = vi.mocked(relatedRanking).mock.lastCall![1];
    const bulb = pageByRoute("lamp", "bulb")!.pageId;
    expect(allowed("lamp", bulb)).toBe(true);
    expect(allowed("other", bulb)).toBe(false);
  });

  it("are none for a page that is no concept, and none without a ranking", async () => {
    vi.mocked(relatedRanking).mockClear();
    expect(await related("")).toEqual([]);
    expect(relatedRanking).not.toHaveBeenCalled();
    vi.mocked(relatedRanking).mockResolvedValue(null);
    expect(await related("care")).toEqual([]);
  });
});
