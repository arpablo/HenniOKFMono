import path from "node:path";
import { describe, expect, it } from "vitest";
import { conformance } from "@okfmono/okf/findings";
import { severityOf } from "@okfmono/okf/findings";
import { readBundle } from "@okfmono/okf/bundle";
import { FIXTURES, upstreamBundles } from "../../../test-support/helpers";

/**
 * The example bundles in a directory named by `OKF_TEST_BUNDLES`: the four
 * bundles of the OKF project (`okf-acme-retail`, `okf-ga4`,
 * `okf-stackoverflow`, `okf-crypto-bitcoin`) are read without error-level
 * findings, `getting-started` and `showcase` without findings (no error, no
 * warning). Without that directory these tests are skipped. The fixtures of
 * this repository are checked always.
 */

const upstream = upstreamBundles();
if (!upstream) {
  console.warn(
    "OKF_TEST_BUNDLES not set or without okf-acme-retail; the tests of the example bundles are skipped.",
  );
}

const levels = (dir: string) => {
  const b = readBundle(dir, path.basename(dir));
  const of = (s: string) =>
    b.findings
      .filter((f) => severityOf(f.code) === s)
      .map((f) => `${f.code} ${f.file}: ${f.text}`);
  return { bundle: b, errors: of("error"), warnings: of("warning") };
};

describe("the fixtures", () => {
  it.each(["okf-acme-retail", "okf-appendix-a"])(
    "%s is read without errors and warnings",
    (name) => {
      const r = levels(path.join(FIXTURES, name));
      expect(r.errors).toEqual([]);
      expect(r.warnings).toEqual([]);
      expect(conformance(r.bundle.findings).conformant).toBe(true);
    },
  );

  it("okf-02-legacy uses the fallbacks of 0.2 and earlier", () => {
    const r = levels(path.join(FIXTURES, "okf-02-legacy"));
    expect(r.errors).toEqual([]);
    expect(r.bundle.meta).toMatchObject({ okfVersion: null, legacy: true });
    expect(r.bundle.findings.map((f) => f.code).sort()).toEqual([
      "okf-version-missing",
      "path-fallback",
      "path-fallback",
      "path-fallback",
    ]);
    const old = r.bundle.pages.find((p) => p.file === "metrics/revenue-old.md")!;
    expect(old.meta?.supersededBy).toMatchObject({
      state: "page",
      file: "metrics/revenue.md",
      fallback: true,
    });
  });

  it("okf-01-legacy reads timestamp as the date and leaves # Citations in the body", () => {
    const r = levels(path.join(FIXTURES, "okf-01-legacy"));
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    const page = r.bundle.pages.find((p) => p.file === "guides/onboarding.md")!;
    expect(page.meta?.lastChanged).toEqual({
      iso: "2025-03-01T09:30:00.000Z",
      raw: "2025-03-01T09:30:00Z",
      from: "timestamp",
    });
    expect(page.meta?.sources).toEqual([]);
  });
});

describe.skipIf(!upstream)("the example bundles in OKF_TEST_BUNDLES", () => {
  it.each(["okf-acme-retail", "okf-ga4", "okf-stackoverflow", "okf-crypto-bitcoin"])(
    "%s is read without error-level findings",
    (name) => {
      const r = levels(path.join(upstream!, name));
      expect(r.errors).toEqual([]);
      expect(r.bundle.pages.length).toBeGreaterThan(10);
    },
  );

  it.each(["getting-started", "showcase"])("%s is read without findings", (name) => {
    const r = levels(path.join(upstream!, name));
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
  });
});
