import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { BundleRow, MediaRow } from "@okfmono/okf-index/read";
import { IMAGE_BYTES, IMAGE_SIDE, SVG_BYTES, readImage } from "@okfmono/okf-mcp/images";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** What `read_image` gives of a file, and what it refuses because a model could not take it in. */

const png = (width: number, height: number, length = 64) => {
  const b = Buffer.alloc(length);
  b.write("\x89PNG\r\n\x1a\n", 0, "latin1");
  b.write("IHDR", 12, "latin1");
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  return b;
};
const webp = Buffer.from("RIFF\0\0\0\0WEBPVP8 ", "latin1");
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>';

const root = makeBundle({
  "good.png": png(20, 10),
  "wrong-ending.jpg": png(20, 10),
  "good.webp": webp,
  "drawing.svg": SVG,
  "broken.png": "no image",
  "wide.png": png(IMAGE_SIDE + 1, 10),
  "heavy.png": png(20, 10, IMAGE_BYTES + 1),
  "heavy.svg": SVG + " ".repeat(SVG_BYTES),
});
const restore = setIndex(tempDir("images"), { pictures: root });
afterAll(() => {
  restore();
  cleanUp();
});

const read = (file: string) =>
  readImage(
    { source: "", location: "pictures" } as BundleRow,
    {
      path: file,
      type: file.endsWith(".svg") ? "image/svg+xml" : "image/png",
    } as MediaRow,
  );

describe("readImage", () => {
  it("gives an image with the type its bytes say", () => {
    const data = fs.readFileSync(path.join(root, "good.png")).toString("base64");
    expect(read("good.png")).toEqual({ kind: "image", type: "image/png", bytes: 64, data });
    expect(read("wrong-ending.jpg")).toMatchObject({ kind: "image", type: "image/png" });
    expect(read("good.webp")).toMatchObject({ kind: "image", type: "image/webp" });
  });

  it("gives an SVG as its source", () => {
    expect(read("drawing.svg")).toEqual({ kind: "svg", bytes: SVG.length, text: SVG });
  });

  it("refuses what a model could not take in", () => {
    for (const file of ["wide.png", "heavy.png", "heavy.svg"]) {
      expect(read(file), file).toEqual({ kind: "refused", why: "too-large" });
    }
    expect(read("broken.png")).toEqual({ kind: "refused", why: "unreadable" });
    expect(read("gone.png")).toEqual({ kind: "refused", why: "missing" });
    expect(read("../good.png")).toEqual({ kind: "refused", why: "missing" });
  });
});
