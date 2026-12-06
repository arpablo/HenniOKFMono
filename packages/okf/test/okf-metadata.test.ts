import { describe, expect, it } from "vitest";
import type { LocalFinding } from "@okfmono/okf/findings";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { type NormalizeContext, isSpdx, normalizeConcept } from "@okfmono/okf/metadata";
import type { BundleFiles } from "@okfmono/okf/resolve";

/**
 * The metadata model (§4.1, §5, §10, §11.2). The rule numbers are those of the page "Consumer rules" of the knowledge bundle (`knowledge/reference/consumer-rules.md`).
 */

const files: BundleFiles = {
  pages: new Set(["index.md", "metrics/revenue.md", "metrics/old.md", "policies/p.md"]),
  assets: new Set(["attesters/check.py", "lib/rev.sql"]),
  dirs: new Set(["", "metrics", "policies", "attesters", "lib"]),
  legacy: false,
};

function normalize(yaml: string, options: Partial<NormalizeContext> = {}, body = "") {
  const fm = parseFrontMatter(`---\n${yaml}\n---\n${body}`);
  if (fm.state !== "ok") throw new Error(fm.state === "unreadable" ? fm.reason : "none");
  return normalizeConcept(fm.data, {
    file: "metrics/revenue.md",
    files,
    pageIdOf: (f) => `id:${f}`,
    legacy: false,
    ...options,
  });
}

const codes = (findings: LocalFinding[]) => findings.map((f) => f.code);

describe("the keys of §4.1", () => {
  it("rule 18: type is any string and shown as it is; a number is read as text with a warning", () => {
    expect(normalize("type: Something Unheard Of").meta.type).toBe("Something Unheard Of");
    const r = normalize("type: 42");
    expect(r.meta.type).toBe("42");
    expect(codes(r.findings)).toContain("value-unquoted");
  });

  it("rule 15: values that parse as number or boolean give value-unquoted", () => {
    const r = normalize("type: A\ntitle: 2026\ndescription: true\nstatus: 1");
    expect(r.meta.title).toBe("2026");
    expect(r.meta.description).toBe("true");
    expect(codes(r.findings).filter((c) => c === "value-unquoted")).toHaveLength(3);
  });

  it("rule 21: resource is a path field, resolved and stored with its state", () => {
    expect(normalize("type: A\nresource: https://example.org/t").meta.resource).toMatchObject({
      state: "url",
    });
    expect(normalize("type: A\nresource: /policies/p.md").meta.resource).toMatchObject({
      state: "page",
      pageId: "id:policies/p.md",
    });
    const missing = normalize("type: A\nresource: /nowhere.md");
    expect(missing.meta.resource).toMatchObject({ state: "unresolved" });
    expect(codes(missing.findings)).toContain("path-unresolved");
    expect(codes(normalize("type: A\nresource: ../../x").findings)).toContain("path-outside");
  });

  it("rule 22, rule 87: tags are a list; a scalar is one tag, never split at commas", () => {
    expect(normalize("type: A\ntags: [Finance,  Revenue , finance]").meta.tags).toEqual([
      "finance",
      "revenue",
    ]);
    const scalar = normalize('type: A\ntags: "a, b"');
    expect(scalar.meta.tags).toEqual(["a, b"]);
    expect(codes(scalar.findings)).toContain("tags-scalar");
  });

  it("rule 23: unknown keys are kept, at every level; without x- an info", () => {
    const r = normalize(
      "type: A\nx-acme-owner: finance\nowner: finance\nsources:\n  - { resource: https://a.example, x-rank: 1 }",
    );
    expect(r.meta.extensionKeys).toEqual(["x-acme-owner", "owner"]);
    expect(r.meta.hasExtensions).toBe(true);
    expect(r.meta.sources[0].extensions).toEqual({ "x-rank": 1 });
    expect(
      r.findings.filter((f) => f.code === "extension-unprefixed").map((f) => f.text),
    ).toEqual([expect.stringContaining("owner")]);
  });
});

describe("rule 86: absent, null, empty string and empty list are the same", () => {
  it("for every key", () => {
    const r = normalize(
      'type: A\ntitle: ""\ntags: []\nstale_after: ""\nsources: null\nverified: []\nstatus: ""',
    );
    expect(r.meta).toMatchObject({
      title: null,
      tags: [],
      staleAfter: null,
      sources: [],
      verified: [],
      status: { raw: null, effective: "stable" },
    });
    expect(r.findings).toEqual([]);
  });
});

describe("sources (§5.1)", () => {
  it("rule 32, rule 89: an entry without resource is ignored with entry-incomplete", () => {
    const r = normalize(
      "type: A\nsources:\n  - { id: a, title: No resource }\n  - { resource: https://b.example }",
    );
    expect(r.meta.sources).toHaveLength(1);
    expect(r.findings.find((f) => f.code === "entry-incomplete")?.text).toContain("sources[1]");
  });

  it("rule 33: id, title, author, usage_count, last_modified and the window", () => {
    const r = normalize(
      [
        "type: A",
        "sources:",
        "  - id: dash",
        "    resource: https://bi.example/d",
        "    title: Dashboard",
        '    author: "team:finance"',
        "    usage_count: 5000",
        "    last_modified: 2026-06-18T00:00:00Z",
        "  - { resource: /policies/p.md, usage_count: many }",
        "  - { resource: all queries in project X }",
        '  - { resource: "https://x.example", id: dash }',
        "usage_window: { from: 2026-06-01T00:00:00Z, to: 2026-06-30T00:00:00Z }",
      ].join("\n"),
    );
    const [dash, policy, scope, twice] = r.meta.sources;
    expect(dash).toMatchObject({
      id: "dash",
      joinable: true,
      anchor: "source-dash",
      label: "Dashboard",
      usageCount: 5000,
      author: { form: "team" },
      lastModified: { state: "instant" },
    });
    expect(policy).toMatchObject({
      resource: { state: "page", file: "policies/p.md" },
      usageCount: null,
      anchor: "source-2",
    });
    expect(scope.resource.state).toBe("descriptor");
    expect(twice.joinable).toBe(false);
    expect(codes(r.findings)).toEqual(
      expect.arrayContaining(["entry-incomplete", "source-id-duplicate"]),
    );
    expect(r.meta.usageWindow).toMatchObject({
      from: { state: "instant" },
      to: { state: "instant" },
    });
  });

  it("a usage_count without any window gives usage-window-missing", () => {
    const r = normalize(
      "type: A\nsources:\n  - { resource: https://a.example, usage_count: 3 }",
    );
    expect(codes(r.findings)).toContain("usage-window-missing");
    const own = normalize(
      "type: A\nsources:\n  - { resource: https://a.example, usage_count: 3, usage_window: { from: 2026-01-01, to: 2026-02-01 } }",
    );
    expect(codes(own.findings)).not.toContain("usage-window-missing");
  });
});

describe("generated and verified (§5.2)", () => {
  it("rule 37: generated needs by; at is the last meaningful change", () => {
    const r = normalize("type: A\ngenerated: { by: agent/1.0, at: 2026-06-20T14:00:00Z }");
    expect(r.meta.generated).toMatchObject({ by: { form: "tool" }, at: { state: "instant" } });
    expect(r.meta.lastChanged).toMatchObject({
      from: "generated",
      iso: "2026-06-20T14:00:00.000Z",
    });
    const noBy = normalize("type: A\ngenerated: { at: 2026-06-20T14:00:00Z }");
    expect(noBy.meta.generated).toBeNull();
    expect(codes(noBy.findings)).toContain("entry-incomplete");
  });

  it("rule 31: generated.at and verified[].at as only a date give a warning", () => {
    const r = normalize(
      'type: A\ngenerated: { by: "human:a", at: 2026-06-20 }\nverified: { by: "human:b", at: "2026-07-01" }',
    );
    expect(codes(r.findings).filter((c) => c === "timestamp-date-only")).toHaveLength(2);
    expect(r.meta.verified[0].counted).toBe(true);
  });

  it("rule 38: an event without by or at is not counted; malformed at neither", () => {
    const r = normalize(
      'type: A\nverified:\n  - { by: "human:a" }\n  - { at: 2026-07-01T00:00:00Z }\n  - { by: "human:c", at: soon }\n  - nonsense\n  - { by: "human:d", at: 2026-07-02T00:00:00Z }',
    );
    expect(r.meta.verified.map((v) => [v.counted, v.reason])).toEqual([
      [false, "at-missing"],
      [false, "by-missing"],
      [false, "at-malformed"],
      [false, "not-a-mapping"],
      [true, null],
    ]);
    expect(codes(r.findings)).toEqual(
      expect.arrayContaining(["entry-incomplete", "timestamp-malformed"]),
    );
  });

  it("rule 39: a bare verified mapping is a list of one", () => {
    const r = normalize('type: A\nverified: { by: "human:a", at: 2026-07-01T09:00:00Z }');
    expect(r.meta.verified).toHaveLength(1);
    expect(r.meta.verified[0]).toMatchObject({ counted: true, by: { human: true } });
  });

  it("verification-outdated: every valid event is older than generated.at", () => {
    const r = normalize(
      'type: A\ngenerated: { by: agent/1, at: 2026-07-01T00:00:00Z }\nverified: { by: "human:a", at: 2026-06-01T00:00:00Z }',
    );
    expect(codes(r.findings)).toContain("verification-outdated");
  });

  it("an actor that is neither form gives actor-malformed", () => {
    const r = normalize('type: A\ngenerated: { by: "just a name", at: 2026-07-01T00:00:00Z }');
    expect(codes(r.findings)).toContain("actor-malformed");
  });
});

describe("lifecycle (§5.4, §5.5)", () => {
  it("rule 43, rule 90: absent is stable; an unknown value is kept and not stable", () => {
    expect(normalize("type: A").meta.status).toEqual({ raw: null, effective: "stable" });
    expect(normalize("type: A\nstatus: draft").meta.status.effective).toBe("draft");
    const unknown = normalize("type: A\nstatus: Deprecated");
    expect(unknown.meta.status).toEqual({ raw: "Deprecated", effective: "unknown" });
    expect(codes(unknown.findings)).toContain("value-unknown");
  });

  it("rule 44: superseded_by counts only with deprecated", () => {
    const ok = normalize("type: A\nstatus: deprecated\nsuperseded_by: /metrics/old.md");
    expect(ok.meta.supersededBy).toMatchObject({ state: "page", file: "metrics/old.md" });
    const ignored = normalize("type: A\nstatus: stable\nsuperseded_by: /metrics/old.md");
    expect(ignored.meta.supersededBy).toBeNull();
    expect(ignored.meta.supersededRaw).toBe("/metrics/old.md");
    expect(codes(ignored.findings)).toContain("superseded-not-deprecated");
    const missing = normalize("type: A\nstatus: deprecated\nsuperseded_by: /metrics/gone.md");
    expect(codes(missing.findings)).toContain("path-unresolved");
  });

  it("rule 46, rule 47: empty stale_after is absent; unparseable is malformed", () => {
    expect(normalize("type: A\nstale_after: null").meta.staleAfter).toBeNull();
    const bad = normalize('type: A\nstale_after: "next year"');
    expect(bad.meta.staleAfter).toEqual({ state: "malformed", raw: "next year" });
    expect(codes(bad.findings)).toContain("timestamp-malformed");
  });
});

describe("the v0.1 key timestamp (§12.1, Appendix B.1)", () => {
  it("rule 93: in a legacy bundle it is the date only when generated is absent", () => {
    const legacy = normalize("type: A\ntimestamp: 2025-03-01T09:30:00Z", { legacy: true });
    expect(legacy.meta.lastChanged).toMatchObject({ from: "timestamp" });
    expect(legacy.findings).toEqual([]);
    const both = normalize(
      "type: A\ntimestamp: 2025-03-01T09:30:00Z\ngenerated: { by: agent/1, at: 2026-01-01T00:00:00Z }",
      { legacy: true },
    );
    expect(both.meta.lastChanged).toMatchObject({ from: "generated" });
  });

  it("in a bundle of 0.3 it is no date and gives legacy-key", () => {
    const r = normalize("type: A\ntimestamp: 2025-03-01T09:30:00Z");
    expect(r.meta.lastChanged).toBeNull();
    expect(codes(r.findings)).toEqual(["legacy-key"]);
  });
});

describe("Attested Computations (§10)", () => {
  const contract = (yaml: string, body = "") =>
    normalize(`type: Attested Computation\n${yaml}`, {
      computation: (() => {
        // The body facts come from lib/okf/markdown.ts in the bundle reader.
        const blocks = [...body.matchAll(/```(\w*)\n([\s\S]*?)```/g)].map((m) => ({
          lang: m[1] || null,
          code: m[2],
          line: null,
        }));
        return { found: body.includes("# Computation"), blocks };
      })(),
    });

  it("rule 77, rule 78, rule 79: runtime, parameters, executor and attester", () => {
    const r = contract(
      [
        "runtime: bigquery",
        "parameters:",
        "  - { name: year, type: integer, required: true }",
        "  - { name: segment, type: string }",
        "  - { name: broken }",
        "executor: { resource: /lib/rev.sql, receipt: [job_id, executed_sql] }",
        "attester: { resource: /attesters/check.py }",
      ].join("\n"),
      "# Computation\n\n```sql\nSELECT 1\n```\n",
    );
    expect(r.meta.contract).toMatchObject({
      runtime: "bigquery",
      parameters: [
        { name: "year", type: "integer", required: true },
        { name: "segment", type: "string", required: false },
      ],
      computation: { source: "inline", block: { lang: "sql" } },
      executor: { receipt: ["job_id", "executed_sql"], resource: { state: "asset" } },
      attester: { resource: { state: "asset", mediaType: "text/plain; charset=utf-8" } },
      attestable: true,
      reasons: [],
    });
    expect(codes(r.findings)).toEqual(["entry-incomplete"]);
  });

  it("rule 80, rule 81: without runtime, attester or computation it is not attestable", () => {
    const r = contract("parameters: { name: year, type: integer }");
    expect(r.meta.contract).toMatchObject({
      attestable: false,
      reasons: ["no-runtime", "no-attester", "no-computation"],
      parameters: [{ name: "year" }],
    });
    expect(codes(r.findings)).toEqual(
      expect.arrayContaining(["runtime-missing", "attester-missing", "computation-missing"]),
    );
  });

  it("rule 82: the field wins over a block; several blocks warn", () => {
    const twice = contract(
      "runtime: bigquery\ncomputation: /lib/rev.sql\nattester: { resource: /attesters/check.py }",
      "# Computation\n\n```sql\nSELECT 1\n```\n",
    );
    expect(twice.meta.contract?.computation).toMatchObject({
      source: "field",
      field: { file: "lib/rev.sql" },
    });
    expect(codes(twice.findings)).toContain("computation-twice");
    const blocks = contract(
      "runtime: bigquery\nattester: { resource: /attesters/check.py }",
      "# Computation\n\n```sql\nSELECT 1\n```\n\n```sql\nSELECT 2\n```\n",
    );
    expect(codes(blocks.findings)).toContain("computation-blocks");
    expect(blocks.meta.contract?.computation).toMatchObject({
      source: "inline",
      block: { code: "SELECT 1\n" },
    });
    const missingFile = contract(
      "runtime: bigquery\ncomputation: /lib/gone.sql\nattester: { resource: /attesters/check.py }",
    );
    expect(missingFile.meta.contract?.attestable).toBe(false);
    expect(codes(missingFile.findings)).toEqual(
      expect.arrayContaining(["path-unresolved", "computation-missing"]),
    );
  });
});

describe("bundle metadata (§8.1)", () => {
  it("rule 69: license as a path or as an SPDX expression", () => {
    expect(isSpdx("CC-BY-4.0")).toBe(true);
    expect(isSpdx("MIT OR Apache-2.0")).toBe(true);
    expect(isSpdx("(MIT AND BSD-3-Clause) WITH Classpath-exception-2.0")).toBe(true);
    expect(isSpdx("all rights reserved, ask us")).toBe(false);
  });
});
