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
        .filter(([k, v]) => v.severity === s && !k.startsWith("scp-"))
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
      "hazard-block",
      "link-broken",
      "link-scheme",
      "media-type",
      "okf-version-unknown",
      "stale",
      "verification-outdated",
    ]);
    const scp = (s: string) =>
      Object.entries(FINDING_CODES)
        .filter(([k, v]) => v.severity === s && k.startsWith("scp-"))
        .map(([k]) => k)
        .sort();
    // The codes of the Structured Concept Profile, as its page "Consumers" lists them.
    expect(scp("error")).toEqual([
      "scp-id-duplicate",
      "scp-id-invalid",
      "scp-lang-invalid",
      "scp-not-mapping",
      "scp-relation-shape",
      "scp-revision-invalid",
    ]);
    expect(scp("info")).toEqual([
      "scp-hazard-target",
      "scp-key-unknown",
      "scp-relation-unknown",
      "scp-role-retired",
      "scp-translation-outdated",
    ]);
    for (const [k, v] of Object.entries(FINDING_CODES)) {
      if (k.startsWith("scp-")) expect(v.rule, k).toBe("SCP 0.2");
    }
    expect(countBySeverity([{ code: "stale" }, { code: "path-hidden" }])).toEqual({
      error: 0,
      warning: 1,
      info: 1,
    });
  });
});
