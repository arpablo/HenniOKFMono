import { afterAll, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { type Check, checkedVersion } from "@okfmono/okf/check-version";
import { conformance } from "@okfmono/okf/findings";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

afterAll(() => cleanUp());

const codes = (version: string | null, check?: Check) => {
  const { findings } = readBundle(
    makeBundle({
      "index.md": `---\n${version ? `okf_version: "${version}"\n` : ""}title: T\n---\n\n[A](a.md)\n`,
      "a.md": "---\ntype: Guide\nowner: ada\n---\n\nText.\n",
      "b.md": "No front matter.\n",
      "log.md": "---\nx: 1\n---\n\n# Log\n",
    }),
    "bundle",
    { check },
  );
  return {
    codes: findings.map((f) => f.code).sort(),
    conformant: conformance(findings).conformant,
  };
};
const LATEST = ["extension-unprefixed", "log-front-matter", "not-a-concept"];

describe("the version a bundle is checked against", () => {
  it("is 0.3 unless the declared one is asked for and known", () => {
    for (const v of ["0.1", "0.2", "0.3", "0.9", null]) {
      expect(checkedVersion(v, "latest")).toBe("0.3");
    }
    expect(
      ["0.1", "0.2", "0.3", "0.9", null].map((v) => checkedVersion(v, "declared")),
    ).toEqual(["0.1", "0.2", "0.3", "0.3", "0.3"]);
  });

  it("decides the findings and the conformance", () => {
    expect(codes("0.2").codes).toEqual(LATEST);
    for (const v of ["0.1", "0.2"]) {
      expect(codes(v, "declared")).toEqual({
        codes: ["root-index-keys", "type-required"],
        conformant: false,
      });
    }
    expect(codes("0.3", "declared")).toEqual(codes("0.3"));
    expect(codes(null, "declared").codes).toEqual([...LATEST, "okf-version-missing"].sort());
  });

  it("changes nothing else of what is read", () => {
    const root = makeBundle({
      "index.md": '---\nokf_version: "0.2"\ntitle: T\n---\n\n[A](a.md)\n',
      "a.md": "---\ntype: Guide\ntimestamp: 2026-01-01T00:00:00Z\n---\n\nText.\n",
    });
    const { findings: a, ...latest } = readBundle(root, "b");
    const { findings: b, ...declared } = readBundle(root, "b", { check: "declared" });
    expect(declared).toEqual(latest);
    expect(b).not.toEqual(a);
  });
});
