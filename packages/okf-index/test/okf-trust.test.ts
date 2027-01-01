import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import {
  closeIndex,
  conceptFields,
  getBundle,
  getMedia,
  getPage,
  pageByRoute,
} from "@okfmono/okf-index/read";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { normalizeConcept } from "@okfmono/okf/metadata";
import {
  computeStaleness,
  computeTrust,
  followReplacement,
  pageTrust,
  showsTierBadge,
  sourceChangedSince,
} from "@okfmono/okf/trust";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";
import { indexConfig } from "@okfmono/okf-index/config";

/**
 * Provenance, trust and lifecycle, computed when shown,
 * with a fixed clock. The rule numbers are those of
 * the list of consumer rules (`context/consumer-rules.md`).
 */

const files = {
  pages: new Set(["index.md", "a.md"]),
  assets: new Set<string>(),
  dirs: new Set([""]),
  legacy: false,
};

function meta(yaml: string) {
  const fm = parseFrontMatter(`---\ntype: A\n${yaml}\n---\n`);
  if (fm.state !== "ok") throw new Error("unreadable");
  return normalizeConcept(fm.data, { file: "a.md", files, pageIdOf: (f) => f, legacy: false })
    .meta;
}

const at = (iso: string) => new Date(iso);

describe("trust tiers (§5.3), the edge cases", () => {
  const tier = (yaml: string) => computeTrust(meta(yaml)).tier;
  const GEN = "generated: { by: agent/1, at: 2026-06-20T12:00:00Z }";

  it("rule 40, rule 41: the tier comes only from current events", () => {
    expect(tier("")).toBe("unverified");
    expect(tier(GEN)).toBe("unverified");
    expect(tier(`${GEN}\nverified: { by: "human:a", at: 2026-06-20T12:00:00Z }`)).toBe(
      "human-reviewed",
    );
    expect(tier(`${GEN}\nverified: { by: "human:a", at: 2026-06-19T12:00:00Z }`)).toBe(
      "unverified",
    );
    expect(tier(`${GEN}\nverified: { by: "team:fpa", at: 2026-06-21T00:00:00Z }`)).toBe(
      "machine-confirmed",
    );
    expect(
      tier(
        `${GEN}\nverified:\n  - { by: "process:nightly", at: 2026-06-21T00:00:00Z }\n  - { by: "human:a", at: 2026-06-01T00:00:00Z }`,
      ),
    ).toBe("machine-confirmed");
    // A date only means 00:00 UTC and is compared as such.
    expect(tier(`${GEN}\nverified: { by: "human:x", at: "2026-06-21" }`)).toBe(
      "human-reviewed",
    );
    // Authorship is not verification.
    expect(tier('generated: { by: "human:a", at: 2026-06-20T12:00:00Z }')).toBe("unverified");
    // A malformed actor counts as non-human.
    expect(tier(`${GEN}\nverified: { by: "Human:a", at: 2026-06-21T00:00:00Z }`)).toBe(
      "machine-confirmed",
    );
  });

  it("without generated, or without a readable generated.at, every valid event is current", () => {
    const t = computeTrust(meta('verified: { by: "human:a", at: 2020-01-01T00:00:00Z }'));
    expect(t).toMatchObject({ tier: "human-reviewed", allCurrentBecause: "no-generated" });
    const noAt = computeTrust(
      meta('generated: { by: agent/1 }\nverified: { by: "human:a", at: 2020-01-01T00:00:00Z }'),
    );
    expect(noAt).toMatchObject({
      tier: "human-reviewed",
      allCurrentBecause: "generated-without-at",
    });
    // generated without by is ignored: every event current.
    expect(
      computeTrust(
        meta(
          'generated: { at: 2026-01-01T00:00:00Z }\nverified: { by: "human:a", at: 2020-01-01T00:00:00Z }',
        ),
      ).tier,
    ).toBe("human-reviewed");
  });

  it("an event with an unreadable at is never current; the history lists it as not counted", () => {
    const t = computeTrust(
      meta(
        `${GEN}\nverified:\n  - { by: "human:a", at: soon }\n  - { by: "human:b", at: 2026-06-01T00:00:00Z }\n  - { by: "process:p", at: 2026-06-22T00:00:00Z }`,
      ),
    );
    expect(t.tier).toBe("machine-confirmed");
    expect(t.history.map((h) => [h.event.by?.raw, h.state])).toEqual([
      ["process:p", "current"],
      ["human:b", "before-last-change"],
      ["human:a", "not-counted"],
    ]);
    expect(t.latest?.by?.raw).toBe("process:p");
  });

  it("rule 42: the tier is advisory; the badge shows only where the bundle uses trust", () => {
    expect(showsTierBadge({ usesTrust: false })).toBe(false);
    expect(showsTierBadge({ usesTrust: true })).toBe(true);
  });
});

describe("a source that changed after the check (§5.1, §5.3)", () => {
  const GEN = "generated: { by: agent/1, at: 2026-06-20T12:00:00Z }";
  const source = (time: string) => meta(`generated: { by: agent/2, at: ${time} }`);
  const since = (yaml: string, time: string) => sourceChangedSince(meta(yaml), source(time));
  const HUMAN = `${GEN}\nverified: { by: "human:a", at: 2026-07-01T00:00:00Z }`;

  it("names the change only when it came after the check", () => {
    expect(since(HUMAN, "2026-06-30T23:59:59Z")).toBeNull();
    expect(since(HUMAN, "2026-07-01T00:00:00Z")).toBeNull();
    expect(since(HUMAN, "2026-07-01T00:00:01Z")).toMatch(/^2026-07-01T00:00:01/);
  });

  it("says nothing without a current check or without a readable change of the source", () => {
    expect(since(GEN, "2026-08-01T00:00:00Z")).toBeNull();
    expect(
      since(`${GEN}\nverified: { by: "human:a", at: 2026-06-01T00:00:00Z }`, "2026-08-01"),
    ).toBeNull();
    expect(since(HUMAN, "soon")).toBeNull();
    expect(sourceChangedSince(meta(HUMAN), meta(""))).toBeNull();
    expect(sourceChangedSince(meta(HUMAN), meta("generated: { by: agent/2 }"))).toBeNull();
  });

  it("a later process does not hide that the human review is older", () => {
    const both = `${GEN}\nverified:\n  - { by: "human:a", at: 2026-07-01T00:00:00Z }\n  - { by: "process:nightly", at: 2026-09-01T00:00:00Z }`;
    expect(since(both, "2026-08-01T00:00:00Z")).not.toBeNull();
    const machine = `${GEN}\nverified: { by: "process:nightly", at: 2026-09-01T00:00:00Z }`;
    expect(since(machine, "2026-08-01T00:00:00Z")).toBeNull();
    expect(since(machine, "2026-09-02T00:00:00Z")).not.toBeNull();
  });
});

describe("staleness (§5.5)", () => {
  it("rule 45, rule 47, rule 91: stale when now >= stale_after; malformed is never fresh", () => {
    const s = (yaml: string, now: string) => computeStaleness(meta(yaml).staleAfter, at(now));
    expect(s("stale_after: 2026-12-31", "2026-12-31T00:00:00Z")).toEqual({
      state: "stale",
      since: "2026-12-31T00:00:00.000Z",
    });
    expect(s("stale_after: 2026-12-31", "2026-12-30T23:59:59Z").state).toBe("fresh");
    expect(s('stale_after: "next year"', "2026-01-01T00:00:00Z")).toEqual({
      state: "malformed",
      raw: "next year",
    });
    expect(s('stale_after: ""', "2026-01-01T00:00:00Z").state).toBe("absent");
  });

  it("chains of superseded_by end at the first page that is not deprecated; loops give none", () => {
    const graph: Record<string, { replacement: string | null; deprecated: boolean }> = {
      a: { replacement: "b", deprecated: true },
      b: { replacement: "c", deprecated: true },
      c: { replacement: null, deprecated: false },
      x: { replacement: "y", deprecated: true },
      y: { replacement: "x", deprecated: true },
    };
    expect(followReplacement("a", (id) => graph[id] ?? null)).toBe("c");
    expect(followReplacement("x", (id) => graph[id] ?? null)).toBeNull();
  });
});

describe("with the fixtures in the index", () => {
  let restore: () => void;
  beforeAll(() => {
    restore = setIndex(tempDir("trust"));
    const locations = ["okf-acme-retail", "okf-appendix-a"].map((name) => ({
      name,
      directory: name,
      root: path.join(FIXTURES, name),
      source: "",
      location: name,
      commit: null,
      rank: 0,
    }));
    buildIndex(locations, indexConfig().indexFile());
  });
  afterAll(() => {
    closeIndex();
    restore();
    cleanUp();
  });

  const view = (bundle: string, route: string, now: string) => {
    const p = pageByRoute(bundle, route);
    if (!p) throw new Error(`no page ${route}`);
    return { page: p, ...pageTrust(conceptFields(p), at(now)) };
  };

  it("reproduces the table of the worked example of the standard (Appendix A) on 2026-07-01", () => {
    const now = "2026-07-01T00:00:00Z";
    const rows = [
      "metrics/income-statement",
      "computations/revenue",
      "computations/profit",
    ].map((route) => {
      const v = view("okf-appendix-a", route, now);
      return [
        route,
        v.trust.tier,
        v.staleness.state === "fresh" || v.staleness.state === "absent" ? "yes" : "no",
        v.attestability === null
          ? "no (not a computation)"
          : v.attestability.attestable
            ? v.attestability.dueForReview
              ? "yes, with a staleness warning"
              : "yes"
            : "no",
      ];
    });
    expect(rows).toEqual([
      ["metrics/income-statement", "human-reviewed", "yes", "no (not a computation)"],
      ["computations/revenue", "human-reviewed", "yes", "yes"],
      ["computations/profit", "machine-confirmed", "no", "yes, with a staleness warning"],
    ]);
  });

  it("verifies the trust display of okf-acme-retail on 2026-11-30 and 2027-01-01", () => {
    const expected: Array<[string, string, string, string, string, string]> = [
      ["metrics/revenue", "human-reviewed", "stable", "fresh", "stale", "-"],
      ["metrics/gross-margin", "human-reviewed", "stable", "fresh", "stale", "-"],
      ["metrics/gross-margin-legacy", "human-reviewed", "deprecated", "absent", "absent", "-"],
      ["computations/revenue-ytd", "human-reviewed", "stable", "fresh", "stale", "attestable"],
      [
        "computations/gross-margin-period",
        "human-reviewed",
        "stable",
        "fresh",
        "stale",
        "attestable",
      ],
      ["policies/revenue-recognition", "human-reviewed", "stable", "fresh", "stale", "-"],
      ["policies/margin-standard", "human-reviewed", "stable", "fresh", "stale", "-"],
      ["tables/orders", "human-reviewed", "stable", "fresh", "stale", "-"],
      ["skills/run-on-bq", "unverified", "stable", "absent", "absent", "-"],
    ];
    const actual = expected.map(([route]) => {
      const a = view("okf-acme-retail", route, "2026-11-30T00:00:00Z");
      const b = view("okf-acme-retail", route, "2027-01-01T00:00:00Z");
      return [
        route,
        a.trust.tier,
        a.lifecycle.effective,
        a.staleness.state,
        b.staleness.state,
        a.attestability ? (a.attestability.attestable ? "attestable" : "not attestable") : "-",
      ];
    });
    expect(actual).toEqual(expected);
    expect(getBundle("okf-acme-retail")).toMatchObject({
      usesTrust: true,
      conformanceErrors: 0,
      errors: 0,
    });
  });

  it("checks the details of okf-acme-retail that the fixtures promise", () => {
    const legacy = view(
      "okf-acme-retail",
      "metrics/gross-margin-legacy",
      "2026-11-30T00:00:00Z",
    );
    // The event at the same instant as generated.at is current.
    expect(legacy.trust.history.map((h) => h.state)).toEqual(["current"]);
    expect(legacy.lifecycle.display).toBe("deprecated");
    const replacement = getPage("okf-acme-retail", legacy.page.supersededPage!);
    expect(replacement?.route).toBe("metrics/gross-margin");

    const ytd = view("okf-acme-retail", "computations/revenue-ytd", "2026-11-30T00:00:00Z");
    // YAML-native times (unquoted) are read like quoted ones; the actor is a person.
    expect(ytd.page.generated?.at).toMatchObject({
      state: "instant",
      iso: "2026-06-30T14:00:00.000Z",
    });
    expect(ytd.trust.latest?.by).toMatchObject({ form: "human", id: "jsmith@acme" });
    // The footnotes join their sources; sources that are pages link to them.
    expect(ytd.page.citations).toEqual([
      { label: "revenue-policy", source: "source-revenue-policy" },
    ]);
    expect(ytd.page.sources.map((s) => [s.id, s.resource.state, s.resource.file])).toEqual([
      ["revenue-policy", "page", "policies/revenue-recognition.md"],
      ["orders-table", "page", "tables/orders.md"],
    ]);
    // The attester opens as text through the media route.
    expect(ytd.page.contract?.attester?.resource).toMatchObject({
      state: "asset",
      file: "attesters/sql_equality.py",
    });
    expect(getMedia("okf-acme-retail", "attesters/sql_equality.py")?.type).toBe(
      "text/plain; charset=utf-8",
    );
  });
});
