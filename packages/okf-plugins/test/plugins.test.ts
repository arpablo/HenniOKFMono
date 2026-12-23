import { releaseOriginValid, reviewReleases } from "@okfmono/okf-plugins/releases";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { unzip } from "../../../test-support/plugins/unzip";
import { buildIndex } from "@okfmono/okf-index/build";
import { listBundles } from "@okfmono/okf-index/read";
import {
  claudeMarketplace,
  codexCommands,
  installInstructions,
  assembleMarketplace,
  pluginFiles,
  rewriteLinks,
  sha256,
} from "@okfmono/okf-plugins/export";
import { type Plugin, nameOfFile, pluginCandidates } from "@okfmono/okf-plugins/plugins";
import { ZipRejected, isZipPath, zipFiles } from "@okfmono/okf-plugins/zip";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The plugins made from the concepts of the types `OKF-Skill` and
 * `OKF-Plugin`, with and without the OKF Structured Concept Profile: which
 * plugins the index gives, the files of a plugin for
 * Claude Code and Codex, the marketplace, and the zip file.
 */

const ROOT = (title: string) =>
  `---\nokf_version: "0.3"\ntitle: ${title}\ndescription: The bundle ${title}.\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n\n# ${title}\n`;
const page =
  (type: string) => (title: string, description: string, block: string, body: string) =>
    `---\ntype: ${type}\ntitle: ${title}\ndescription: ${JSON.stringify(description)}\n${block ? `x-okf-scp:\n${block}` : ""}---\n\n${body}`;
const concept = page("Thing");
const skill = page("OKF-Skill");
const plugin = page("okf-plugin");

const CTX = { base: "https://docs.example.org" };
const INFO = {
  name: "docs",
  title: "Docs",
  owner: "Docs",
  description: "Plugins of Docs.",
};
const ADDRESSES = {
  marketplace: `${CTX.base}/plugins/marketplace.json`,
  archive: `${CTX.base}/plugins/marketplace.zip`,
  page: `${CTX.base}/plugins`,
};

/** The plugins of the index that have a skill, in the order of the bundles. */
const plugins = (): Plugin[] =>
  listBundles()
    .flatMap((b) => pluginCandidates(b))
    .filter((p) => p.skills.length > 0);
const archive = (plugin: Plugin, ctx = CTX) => zipFiles(pluginFiles(plugin, ctx));
const marketplace = (list: readonly Plugin[]) =>
  assembleMarketplace(INFO, list, CTX, (p) => pluginFiles(p, CTX));

describe("the zip file", () => {
  it("is read by another library and holds every file as it was", async () => {
    const files = { "b/ü.md": "Größe\n", "a.txt": "", "c/d/e.json": '{"x":1}' };
    expect(await unzip(zipFiles(files))).toEqual(files);
  });

  it("has the same bytes for the same files, in any order", () => {
    const one = zipFiles({ "a.md": "A", "b.md": "B" });
    const two = zipFiles({ "b.md": "B", "a.md": "A" });
    expect(sha256(one)).toBe(sha256(two));
    expect(sha256(zipFiles({ "a.md": "A", "b.md": "C" }))).not.toBe(sha256(one));
  });

  it("refuses a path that leaves the archive", () => {
    for (const p of ["../a", "/a", "a//b", "a/./b", "a\\b", ""]) {
      expect(isZipPath(p), p).toBe(false);
      expect(() => zipFiles({ [p]: "" })).toThrow(ZipRejected);
    }
  });
});

describe("the links of a body", () => {
  it("replaces inline links, images and definitions and keeps the rest", () => {
    const body =
      'See [one](a.md) and [two](b.md#x "t") and ![i](img/p.png).\n\n' +
      "[![n](n.png)](c.md) and [ref] and `[code](a.md)`.\n\n[ref]: d.md\n";
    const out = rewriteLinks(body, (url) =>
      url === "b.md#x" ? null : `https://h/${url.replace(".md", "")}`,
    );
    expect(out).toBe(
      'See [one](https://h/a) and [two](b.md#x "t") and ![i](https://h/img/p.png).\n\n' +
        "[![n](https://h/n.png)](https://h/c) and [ref] and `[code](a.md)`.\n\n[ref]: https://h/d\n",
    );
  });

  it("puts a target with a space or a bracket into angle brackets", () => {
    expect(rewriteLinks("[a](x.md)", () => "https://h/a (b)")).toBe("[a](<https://h/a%20(b)>)");
  });
});

describe("the names", () => {
  it("come from the file, or from the folder of an index.md", () => {
    expect(nameOfFile("skills/Check OKF.md")).toBe("check-okf");
    expect(nameOfFile("skills/review/index.md")).toBe("review");
    expect(nameOfFile("index.md")).toBe("index");
  });
});

describe("the plugins of a library", () => {
  let restore: () => void;
  beforeAll(() => {
    const tools = makeBundle(
      {
        "index.md": ROOT("Tools"),
        "skills/index.md": "# Skills\n\n* [Check](check.md)\n",
        "skills/check.md": skill(
          "Check a thing",
          "Use when a thing\nshould be checked.",
          "  id: urn:example:check\n  revision: 3\n  relations:\n    requires: [../ref/list.md]\n",
          "# Check\n\nRead [the list](../ref/list.md#top), then [the plain page](../plain.md).\n\n![shot](../img/shot.png)\n",
        ),
        "skills/clean.md": skill(
          "Clean",
          "Use to clean.",
          "",
          "# Clean\n\nSee [Check](check.md) and [the web](https://example.org/x).\n",
        ),
        "zz/check.md": skill("Other check", "Use otherwise.", "", "# Other\n"),
        "ref/list.md": concept(
          "The list",
          "A list.",
          "  id: urn:example:list\n  revision: 2\n",
          "# The list\n\nBack to [Check](../skills/check.md).\n",
        ),
        "plain.md": "---\ntype: Thing\ntitle: Plain\n---\n\nPlain.\n",
        "img/shot.png": Buffer.from("89504e470d0a1a0a", "hex"),
        "kit.md": plugin(
          "The kit",
          "Two skills.",
          "  id: urn:example:kit\n  revision: 2\n  relations:\n    contains:\n      - skills/check.md\n      - urn:example:far\n      - plain.md\n",
          "# Kit\n",
        ),
        "empty.md": plugin("Empty", "None.", "", "# Empty\nSee [Plain](plain.md).\n"),
      },
      "tools",
    );
    const far = makeBundle(
      {
        "index.md": ROOT("Far"),
        "far.md": skill("Far skill", "Use from afar.", "  id: urn:example:far\n", "# Far\n"),
      },
      "far",
    );
    const none = makeBundle(
      { "index.md": ROOT("None"), "a.md": "---\ntype: T\n---\n\nA\n" },
      "none",
    );
    const dir = tempDir("plugins");
    restore = setIndex(dir, { tools, far, none });
    buildIndex(
      Object.entries({ tools, far, none }).map(([name, root], rank) => ({
        name,
        directory: name,
        root,
        source: "",
        location: name,
        commit: null,
        rank,
      })),
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const all = plugins;
  const byName = (name: string) => all().find((p) => p.name === name)!;

  it("are one per bundle with skills and one per plugin concept with skills", () => {
    expect(all().map((p) => [p.name, p.kind, p.skills.map((s) => s.name)])).toEqual([
      ["far", "bundle", ["far"]],
      ["tools", "bundle", ["check", "clean", "check-2"]],
      ["tools-kit", "concept", ["check", "far"]],
    ]);
    expect(pluginCandidates(listBundles().find((b) => b.slug === "none")!)).toEqual([]);
  });

  it("carry a version from the revisions", () => {
    // 1 for a bundle, three skills, revisions 1 + 3 + 1.
    expect(byName("tools").version).toBe("1.3.5");
    // The revision of the plugin concept, two skills, revisions 3 + 1.
    expect(byName("tools-kit").version).toBe("2.2.4");
  });

  it("accepts HTTP only on this computer", () => {
    for (const result of reviewReleases(listBundles(), INFO, { base: "http://localhost:3382" }))
      if (!result.ok)
        expect(result.findings.map((f) => f.code)).not.toContain("invalid-origin");
    expect(releaseOriginValid("https://docs.example.org")).toBe(true);
    expect(releaseOriginValid("https://docs.example.org/")).toBe(false);
    expect(releaseOriginValid("http://127.0.0.1:3382")).toBe(true);
    expect(releaseOriginValid("http://docs.example.org")).toBe(false);
  });

  it("rejects non-HTTPS release origins", () => {
    for (const result of reviewReleases(listBundles(), INFO, {
      base: "http://docs.example.org",
    })) {
      expect(result).toMatchObject({
        ok: false,
        findings: expect.arrayContaining([expect.objectContaining({ code: "invalid-origin" })]),
      });
    }
  });
  it("take a skill of another bundle by its concept id", () => {
    const far = byName("tools-kit").skills[1];
    expect(far).toMatchObject({ bundle: "far", route: "far", id: "urn:example:far" });
  });

  it("hold the manifests of Claude Code and Codex", () => {
    const files = pluginFiles(byName("tools-kit"), CTX);
    const claude = JSON.parse(files[".claude-plugin/plugin.json"]) as Record<string, unknown>;
    expect(claude).toEqual({
      name: "tools-kit",
      description: "Two skills.",
      homepage: "https://docs.example.org/read/tools/kit",
    });
    expect(JSON.parse(files["plugin.json"])).toEqual({ ...claude, version: "2.2.4" });
    expect(JSON.parse(files[".codex-plugin/plugin.json"])).toEqual({
      ...claude,
      version: "2.2.4",
      skills: "./skills/",
    });
    expect(Object.keys(files).sort()).toEqual([
      ".claude-plugin/plugin.json",
      ".codex-plugin/plugin.json",
      "README.md",
      "plugin.json",
      "skills/check/SKILL.md",
      "skills/check/references/list.md",
      "skills/check/references/plain.md",
      "skills/far/SKILL.md",
    ]);
  });

  it("write a skill with its front matter, the concepts it links or requires beside it and every other link to the application", () => {
    const files = pluginFiles(byName("tools"), CTX);
    const check = files["skills/check/SKILL.md"];
    expect(check.startsWith("---\nname: check\n")).toBe(true);
    expect(check).toContain('description: "Use when a thing should be checked."');
    expect(check).toContain('  source: "https://docs.example.org/read/tools/skills/check"');
    expect(check).toContain('  revision: "3"');
    expect(check).toContain('  concept-id: "urn:example:check"');
    expect(check).toContain("[the list](references/list.md#top)");
    expect(check).toContain("[the plain page](references/plain.md)");
    expect(check).toContain("![shot](https://docs.example.org/media/tools/img/shot.png)");
    expect(files["skills/check/references/list.md"]).toContain(
      "[Check](https://docs.example.org/read/tools/skills/check)",
    );
    const clean = files["skills/clean/SKILL.md"];
    expect(clean).toContain("[Check](https://docs.example.org/read/tools/skills/check)");
    expect(clean).toContain("[the web](https://example.org/x)");
    expect(clean).not.toContain("concept-id");
  });

  it("are the same bytes at every request, and others under another address", () => {
    const plugin = byName("tools");
    expect(sha256(archive(plugin))).toBe(sha256(archive(plugin)));
    expect(sha256(archive(plugin, { base: "https://other.example.org" }))).not.toBe(
      sha256(archive(plugin)),
    );
  });

  it("stand in the marketplace of Claude Code as archives with their digest", () => {
    const market = claudeMarketplace(
      INFO,
      all(),
      CTX,
      (p) => `${CTX.base}/plugins/${p.name}.zip`,
      (p) => sha256(archive(p)),
    ) as {
      name: string;
      owner: { name: string };
      plugins: { name: string; source: { source: string; url: string; sha256: string } }[];
    };
    expect(market.name).toBe("docs");
    expect(market.owner).toEqual({ name: "Docs" });
    expect(market.plugins.map((p) => p.name)).toEqual(["far", "tools", "tools-kit"]);
    expect(market.plugins[2].source).toEqual({
      source: "archive",
      url: "https://docs.example.org/plugins/tools-kit.zip",
      sha256: sha256(archive(byName("tools-kit"))),
    });
  });

  it("stand in the marketplace directory for Codex and for Claude Code", async () => {
    const files = marketplace(all());
    const codex = JSON.parse(files[".agents/plugins/marketplace.json"]) as {
      name: string;
      plugins: { name: string; source: unknown }[];
    };
    expect(codex.name).toBe("docs");
    expect(codex.plugins[1]).toMatchObject({
      name: "tools",
      source: { source: "local", path: "./plugins/tools" },
    });
    const claude = JSON.parse(files[".claude-plugin/marketplace.json"]) as {
      plugins: { name: string; source: string }[];
    };
    expect(claude.plugins.map((p) => p.source)).toEqual([
      "./plugins/far",
      "./plugins/tools",
      "./plugins/tools-kit",
    ]);
    for (const p of claude.plugins) {
      expect(files[`${p.source.slice(2)}/plugin.json`]).toBeDefined();
      expect(files[`${p.source.slice(2)}/.claude-plugin/plugin.json`]).toBeDefined();
    }
    expect(await unzip(zipFiles(files))).toEqual(files);
  });

  it("are named in the instructions for an agent, with the commands of both agents", () => {
    const text = installInstructions(INFO, all(), CTX, ADDRESSES);
    expect(text).toContain(
      "claude plugin marketplace add https://docs.example.org/plugins/marketplace.json",
    );
    expect(text).toContain("claude plugin install <plugin>@docs");
    expect(text).not.toMatch(/\brm\s+-[^\n]*r/i);
    expect(text).toContain("mktemp -d");
    expect(text).toContain('cmp - "$work/tag"');
    expect(text).toContain("|| shasum -a 256");
    for (const line of codexCommands(INFO, ADDRESSES)) expect(text).toContain(line);
    expect(text).toContain("## `tools-kit`");
    expect(text).toContain("- `far`, from [Far skill](https://docs.example.org/read/far/far).");
    expect(installInstructions(INFO, [], CTX, ADDRESSES)).toContain("there is no plugin");
  });
});

describe("the example bundle okf-review-skills", () => {
  const EXAMPLE = fileURLToPath(
    new URL("../../../examples/okf-review-skills", import.meta.url),
  );
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("review-skills");
    restore = setIndex(dir, { "okf-review-skills": EXAMPLE });
    buildIndex(
      [
        {
          name: "okf-review-skills",
          directory: "okf-review-skills",
          root: EXAMPLE,
          source: "",
          location: "okf-review-skills",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("gives the plugin of the bundle with four skills and the plugin of its concept with two", () => {
    const found = plugins();
    expect(found.map((p) => [p.name, p.skills.map((s) => s.name)])).toEqual([
      [
        "okf-review-skills",
        ["check-okf-bundle", "check-scp-bundle", "check-writing-rules", "write-okf-bundle"],
      ],
      ["okf-review-skills-conformance", ["check-okf-bundle", "check-scp-bundle"]],
    ]);
  });

  it("carries every page a skill links as a reference, so that no link of a skill leaves the plugin but to the application or the web", () => {
    const files = pluginFiles(plugins()[0], CTX);
    expect(
      Object.keys(files)
        .filter((f) => f.includes("/references/"))
        .sort(),
    ).toEqual([
      "skills/check-okf-bundle/references/okf-checklist.md",
      "skills/check-okf-bundle/references/report-format.md",
      "skills/check-scp-bundle/references/report-format.md",
      "skills/check-scp-bundle/references/scp-checklist.md",
      "skills/check-writing-rules/references/report-format.md",
      "skills/check-writing-rules/references/writing-rules.md",
      "skills/write-okf-bundle/references/okf-checklist.md",
      "skills/write-okf-bundle/references/page-forms.md",
    ]);
    for (const [file, text] of Object.entries(files)) {
      if (!file.endsWith(".md")) continue;
      // Not what stands in code.
      const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
      for (const m of prose.matchAll(/\]\(([^)\s]+)/g)) {
        const target = m[1];
        if (/^https?:/.test(target)) continue;
        const local = path.posix.join(path.posix.dirname(file), target.replace(/#.*$/, ""));
        expect(files[local], `${file}: ${target}`).toBeDefined();
      }
    }
  });

  it("builds the review skills as single-plugin marketplaces", async () => {
    const results = reviewReleases(listBundles(), INFO, CTX);
    expect(results).toHaveLength(2);
    for (const result of results) {
      if (!result.ok) throw Error(JSON.stringify(result.findings));
      const market = await unzip(result.marketplace.bytes);
      expect(JSON.parse(market[".agents/plugins/marketplace.json"]).plugins).toHaveLength(1);
      expect(market[`plugins/${result.id}/.claude-plugin/plugin.json`]).toContain(
        '"version": "1.0.0"',
      );
    }
  });
  it("is written into a directory an agent can add as a marketplace", () => {
    const out = tempDir("marketplace");
    for (const [file, text] of Object.entries(marketplace(plugins()))) {
      fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
      fs.writeFileSync(path.join(out, file), text);
    }
    expect(
      fs.existsSync(
        path.join(out, "plugins/okf-review-skills/skills/check-okf-bundle/SKILL.md"),
      ),
    ).toBe(true);
  });
});

describe("the plugins of a bundle without the profile", () => {
  let restore: () => void;
  beforeAll(() => {
    const bare = makeBundle(
      {
        "index.md": `---\nokf_version: "0.3"\ntitle: Bare\n---\n\n# Bare\n`,
        "do.md": skill("Do", "Use to do.", "", "# Do\n\nRead [the table](table.md).\n"),
        "undo.md": skill("Undo", "Use to undo.", "", "# Undo\n\nFirst [Do](do.md).\n"),
        "skip.md": skill("Skip", "Use to skip.", "", "# Skip\n"),
        "table.md": concept("Table", "A table.", "", "# Table\n"),
        "pair.md": plugin(
          "The pair",
          "Do and undo.",
          "",
          "# Pair\n\n* [Do](do.md)\n* [Undo](undo.md)\n\nNot the skill Skip. See [the table](table.md).\n",
        ),
        "old.md": `---\ntype: Skill\ntitle: Old\nx-okf-scp:\n  role: skill\n---\n\n# Old\n`,
      },
      "bare",
    );
    const dir = tempDir("plugins-bare");
    restore = setIndex(dir, { bare });
    buildIndex(
      [
        {
          name: "bare",
          directory: "bare",
          root: bare,
          source: "",
          location: "bare",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("are found by the type alone: a plugin holds the skills its body links", () => {
    const found = plugins();
    expect(found.map((p) => [p.name, p.skills.map((s) => s.name)])).toEqual([
      ["bare", ["do", "skip", "undo"]],
      ["bare-pair", ["do", "undo"]],
    ]);
    // Without the profile every page counts as revision 1.
    expect(found.map((p) => p.version)).toEqual(["1.3.3", "1.2.2"]);
  });

  it("take along the concepts a skill links, but no skill", () => {
    const [, pair] = plugins();
    expect(pair.skills.map((s) => s.references.map((r) => r.name))).toEqual([["table"], []]);
    const files = pluginFiles(pair, CTX);
    expect(files["skills/do/SKILL.md"]).toContain("[the table](references/table.md)");
    expect(files["skills/undo/SKILL.md"]).toContain(
      "[Do](https://docs.example.org/read/bare/do)",
    );
  });
});

describe("publication review", () => {
  function review(
    roots: Record<string, string>,
    versions = new Map<string, string>(),
    beforeReview?: () => void,
    info = INFO,
  ) {
    const dir = tempDir("release-review");
    const restore = setIndex(dir, roots);
    try {
      buildIndex(
        Object.entries(roots).map(([name, root], rank) => ({
          name,
          directory: name,
          root,
          source: "",
          location: name,
          commit: null,
          rank,
        })),
        path.join(dir, "index.sqlite"),
      );
      beforeReview?.();
      return reviewReleases(listBundles(), info, CTX, versions);
    } finally {
      restore();
    }
  }
  afterAll(() => cleanUp());
  const bundle = (ref = "Original", extra = "") =>
    makeBundle({
      "index.md": ROOT("Docs"),
      "task.md": skill(
        "Task",
        "When to run.",
        "  id: urn:example:task\n  relations:\n    requires: [ref.md]\n",
        "# Task\n\n[Reference](ref.md)" + extra,
      ),
      "ref.md": concept("Ref", "Reference.", "", "# " + ref),
    });
  it("freezes one versioned plugin and the identical files in a single-entry marketplace", async () => {
    const roots = { docs: bundle() };
    const [result] = review(roots);
    if (!result.ok) throw Error(JSON.stringify(result.findings));
    expect(result.version).toBe("1.0.0");
    expect(review(roots)[0]).toEqual(result);
    expect(result.plugin.sha256).toBe(sha256(result.plugin.bytes));
    expect(result.marketplace.sha256).toBe(sha256(result.marketplace.bytes));
    const files = await unzip(result.plugin.bytes);
    const market = await unzip(result.marketplace.bytes);
    for (const file of [
      "plugin.json",
      ".claude-plugin/plugin.json",
      ".codex-plugin/plugin.json",
    ])
      expect(JSON.parse(files[file])).toMatchObject({ version: "1.0.0", name: "docs" });
    for (const manifest of [
      ".agents/plugins/marketplace.json",
      ".claude-plugin/marketplace.json",
    ]) {
      const metadata = JSON.parse(market[manifest]);
      expect(metadata.name).toBe("docs-docs");
      expect(metadata.plugins).toHaveLength(1);
      expect(metadata.plugins[0]).not.toHaveProperty("version");
    }
    for (const [file, content] of Object.entries(files))
      expect(market["plugins/docs/" + file]).toBe(content);
    expect(files["skills/task/references/ref.md"]).toContain("Original");
    const [next] = review(roots, new Map([["docs", "1.0.1"]]));
    expect(next).toMatchObject({ ok: true, version: "1.0.1", fingerprint: result.fingerprint });
    const [changed] = review({ docs: bundle("Edited") });
    expect(changed.ok).toBe(true);
    expect(changed).not.toMatchObject({ fingerprint: result.fingerprint });
  });

  it("rejects missing and stale sources without yielding partial archives", () => {
    const docs = bundle();
    expect(
      review({ docs }, undefined, () =>
        fs.appendFileSync(path.join(docs, "ref.md"), "changed"),
      )[0],
    ).toMatchObject({ ok: false, findings: [{ code: "stale-source", file: "ref.md" }] });
    expect(
      review({ docs }, undefined, () =>
        fs.renameSync(path.join(docs, "task.md"), path.join(docs, "moved.md")),
      )[0],
    ).toMatchObject({ ok: false, findings: [{ code: "missing-source", file: "task.md" }] });
  });
  it("keeps the language of a referenced skill and its id across library order changes", async () => {
    const owner = makeBundle({
      "index.md": ROOT("Owner"),
      "kit.md": plugin(
        "Kit",
        "Review.",
        "  id: urn:example:kit\n  lang: de\n  relations:\n    contains: [urn:example:far]\n",
        "# Kit",
      ),
    });
    const localized = (lang: string) =>
      makeBundle({
        "index.md": ROOT(lang),
        "task.md": skill(
          "Review",
          "Check documents.",
          `  id: urn:example:far\n  lang: ${lang}\n`,
          `# ${lang}`,
        ),
      });
    const de = localized("de"),
      en = localized("en");
    const kit = (roots: Record<string, string>) =>
      review(roots, new Map([["owner-kit", "2.1.0-rc.1"]])).find((r) => r.id === "owner-kit")!;
    const result = kit({ owner, de, en });
    if (!result.ok) throw Error(JSON.stringify(result.findings));
    expect(result.sources).toContain("de/task.md");
    expect(result.sources).not.toContain("en/task.md");
    expect((await unzip(result.plugin.bytes))["skills/task/SKILL.md"]).toContain("# de");
    expect(kit({ en, de, owner })).toEqual(result);
  });

  it("reports ambiguous ids for both candidates regardless of library order", () => {
    const a = "a".repeat(64);
    const left = bundle(),
      right = bundle();
    for (const roots of [
      { [a + "-one"]: left, [a + "-two"]: right },
      { [a + "-two"]: right, [a + "-one"]: left },
    ]) {
      const results = review(roots);
      expect(results).toHaveLength(2);
      for (const result of results)
        expect(result).toMatchObject({ id: a, ok: false, findings: [{ code: "collision" }] });
    }
  });
  it("hints at a skill without a description or with one that is cut, and approves it all the same", () => {
    const docs = (description: string) =>
      makeBundle({
        "index.md": ROOT("Docs"),
        "task.md": `---\ntype: OKF-Skill\ntitle: The task\n${description}---\n\n# Task\n`,
      });
    const hints = (description: string) => {
      const [result] = review({ docs: docs(description) });
      expect(result.ok).toBe(true);
      return result.hints;
    };
    expect(hints("")).toEqual([
      { code: "missing-description", bundle: "docs", file: "task.md" },
    ]);
    expect(hints('description: "  "\n')).toMatchObject([{ code: "missing-description" }]);
    expect(hints(`description: ${"a".repeat(1025)}\n`)).toMatchObject([
      { code: "long-description" },
    ]);
    expect(hints(`description: ${"a".repeat(1024)}\n`)).toEqual([]);
  });
  it("rejects reserved names, invalid versions, broken links and dangling relations", () => {
    const docs = bundle();
    expect(review({ marketplace: docs })[0]).toMatchObject({
      ok: false,
      findings: [{ code: "reserved-name" }],
    });
    expect(
      review({ docs }, undefined, undefined, { ...INFO, name: "claude-plugins-official" })[0],
    ).toMatchObject({ ok: false, findings: [{ code: "reserved-name" }] });
    expect(review({ docs }, new Map([["docs", "1.02.0"]]))[0]).toMatchObject({
      ok: false,
      findings: [{ code: "invalid-version" }],
    });
    expect(review({ docs: bundle("Original", " [missing](gone.md)") })[0]).toMatchObject({
      ok: false,
      findings: [{ code: "broken-link" }],
    });
    const bad = makeBundle({
      "index.md": ROOT("Bad"),
      "kit.md": plugin(
        "Kit",
        "A kit.",
        "  id: urn:example:kit\n  relations:\n    contains: [urn:example:gone]\n",
        "# Kit",
      ),
    });
    expect(review({ bad })[0]).toMatchObject({
      ok: false,
      findings: [{ code: "empty-plugin" }, { code: "unresolved-relation" }],
    });
  });
});
