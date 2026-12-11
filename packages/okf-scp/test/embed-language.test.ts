import { afterEach, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionSet } from "@okfmono/okf/extensions";
import { scpReader } from "@okfmono/okf-scp/scp";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/** An embed is taken as written; the profile reports one that leads to the wrong language. */

afterEach(() => cleanUp());

const ROOT = `---\nokf_version: "0.3"\ntitle: Test\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n\n# Test\n`;
const concept = (id: string, lang: string, body: string) =>
  `---\ntype: Thing\ntitle: T\nx-okf-scp:\n  id: urn:example:${id}\n  lang: ${lang}\n---\n\n${body}\n`;

const read = (files: Record<string, string>, on?: string[]) =>
  readBundle(makeBundle(files), "bundle", {
    readers: [scpReader],
    ...(on ? { extensions: extensionSet(on) } : {}),
  });
const found = (b: ReturnType<typeof read>) =>
  b.findings
    .filter((f) => f.code === "scp-embed-language")
    .map((f) => `${f.file}:${f.line} ${f.text}`);

describe("an embed in another language", () => {
  const files = {
    "index.md": ROOT,
    "en/use.md": concept(
      "use",
      "en",
      '[Hot](../de/hot.md "embed")\n\n[Only](../de/only.md "embed")',
    ),
    "de/use.md": concept("use", "de", '[Heiß](hot.md "embed")\n\nSiehe [Hot](../en/hot.md).'),
    "en/hot.md": concept("hot", "en", "Keep away."),
    "de/hot.md": concept("hot", "de", "Abstand halten."),
    "de/only.md": concept("only", "de", "Nur deutsch."),
  };

  it("is a finding where the bundle holds the copy in the language of the page", () => {
    const b = read(files);
    expect(found(b)).toEqual([
      "en/use.md:9 The embed ../de/hot.md leads to the copy in de; the page is in en, and en/hot.md is the copy in that language.",
    ]);
    // The embed is taken as written all the same.
    expect(b.embeds.map((e) => `${e.from} ${e.file}`)).toContain("en/use.md de/hot.md");
  });

  it("is reported only while both extensions are on", () => {
    expect(found(read(files, ["scp"]))).toEqual([]);
    expect(found(read(files, ["embeds"]))).toEqual([]);
  });
});
