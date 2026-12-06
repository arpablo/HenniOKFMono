import { describe, expect, it } from "vitest";
import {
  CONFORMANCE_CODES,
  FINDING_CODES,
  conformance,
  countBySeverity,
  isFindingCode,
} from "@okfmono/okf/findings";

/** The finding codes; their labels are checked in `@okfmono/okf-react`. */
describe("finding codes", () => {
  it("are English, lowercase with hyphens", () => {
    const codes = Object.keys(FINDING_CODES);
    for (const code of codes) expect(code, code).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(isFindingCode("okf-kopf")).toBe(false);
  });

  it("rule 85: conformance depends only on the codes marked §11.1", () => {
    expect([...CONFORMANCE_CODES].sort()).toEqual([
      "front-matter",
      "index-front-matter",
      "log-date",
      "log-front-matter",
    ]);
    expect(conformance([{ code: "bundle-size" }, { code: "not-a-concept" }])).toEqual({
      conformant: true,
      errors: 0,
    });
    expect(conformance([{ code: "log-date" }, { code: "log-date" }]).errors).toBe(2);
  });

  it("have the severities of the table; the application's codes too", () => {
    const by = (s: string) =>
      Object.entries(FINDING_CODES)
        .filter(([, v]) => v.severity === s)
        .map(([k]) => k)
        .sort();
    expect(by("error")).toEqual([
      "bundle-size",
      "front-matter",
      "index-front-matter",
      "log-date",
      "log-front-matter",
      "source-fetch",
      "sources-file",
    ]);
    expect(by("info")).toEqual([
      "attester-missing",
      "extension-unprefixed",
      "footnote-source",
      "link-broken",
      "link-scheme",
      "media-type",
      "okf-version-unknown",
      "stale",
      "verification-outdated",
    ]);
    expect(countBySeverity([{ code: "stale" }, { code: "path-hidden" }])).toEqual({
      error: 0,
      warning: 1,
      info: 1,
    });
  });
});
