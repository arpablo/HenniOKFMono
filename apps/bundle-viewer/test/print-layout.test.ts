import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import type { Config } from "../src/lib/config";
import { readPrintDefault, setPrintDefault } from "../src/lib/print-default";
import {
  DEFAULT_PRINT_LAYOUT,
  type PrintLayout,
  printStyles,
  readPrintLayout,
  sheet,
  writePrintLayout,
} from "../src/lib/print-layout";

const read = (query: string, base?: PrintLayout) =>
  readPrintLayout(new URLSearchParams(query), base);

describe("the layout of a PDF", () => {
  it("takes from an address what is right, and the rest from the default", () => {
    expect(read("paper=toString&facing=yes&margins=huge&size=big&leading=&top=")).toEqual(
      DEFAULT_PRINT_LAYOUT,
    );
    const base = read("paper=b5&size=9&number=0");
    expect(read("facing=1", base)).toEqual({ ...base, facing: true });
    // An empty field takes the size back to that of the paper.
    expect(read("size=", base).size).toBeNull();
    // A checkbox sends its 0 first.
    expect(read("head=0&head=1").head).toBe(true);
    expect(read("head=0").head).toBe(false);
  });

  it("keeps margins and type within what a page can hold", () => {
    const wild = read("margins=own&top=-4&bottom=999&inner=1e9&outer=7,25&size=400");
    expect(wild.own).toEqual({ top: 5, bottom: 60, inner: 60, outer: 7.3 });
    expect(wild.size).toBe(16);
    const { width, inner, outer } = sheet(read("paper=a5&margins=own&inner=60&outer=60"));
    expect(width - inner - outer).toBeGreaterThan(20);
  });

  it("says itself in an address that reads back the same", () => {
    for (const query of [
      "",
      "paper=a5&facing=1&margins=own&top=10&bottom=12.5&inner=20&outer=8&size=9.5",
      "margins=wide&leading=tight&head=0&cover=0&contents=0&number=0&breaks=0",
    ]) {
      expect(readPrintLayout(writePrintLayout(read(query)))).toEqual(read(query));
    }
  });

  it("gives single pages equal sides and pairs of pages a wider one at the binding", () => {
    const single = sheet(read("paper=a5"));
    expect(single.inner).toBe(single.outer);
    const pair = sheet(read("paper=a5&facing=1"));
    expect(pair.inner).toBeGreaterThan(pair.outer);
  });

  it("writes the title of the map so that it ends neither the text nor the style sheet", () => {
    const css = printStyles(DEFAULT_PRINT_LAYOUT, 'Käse "x" \\ </script>\n}');
    expect(css).toContain('content:"Käse \\22 x\\22  \\5c  \\3c \\2f script\\3e \\a \\7d "');
    expect(css).not.toContain("</script");
  });
});

describe("the default of the admin", () => {
  afterAll(cleanUp);

  it("is saved, read, taken back, and no trouble when the file is broken", () => {
    const data = tempDir("print-default");
    const config = { data } as Config;
    expect(readPrintDefault(config)).toEqual(DEFAULT_PRINT_LAYOUT);
    const layout = read("paper=a5&facing=1&margins=own&inner=25&size=9&cover=0");
    setPrintDefault(config, layout);
    expect(readPrintDefault(config)).toEqual(layout);
    const file = path.join(data, "print.json");
    for (const text of ["{", "null", "[1]", '"a5"']) {
      fs.writeFileSync(file, text);
      expect(readPrintDefault(config)).toEqual(DEFAULT_PRINT_LAYOUT);
    }
    fs.writeFileSync(file, '{"paper":"b5","size":null,"head":false}');
    expect(readPrintDefault(config)).toEqual({ ...DEFAULT_PRINT_LAYOUT, paper: "b5" });
    setPrintDefault(config, null);
    expect(fs.existsSync(file)).toBe(false);
  });
});
