import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  BadVector,
  checkVector,
  fakeEncoder,
  normalize,
} from "@okfmono/okf-embeddings/encoder";
import { ModelUnavailable, ensureModelFiles } from "@okfmono/okf-embeddings/models";
import { passagesOf } from "@okfmono/okf-embeddings/passages";
import {
  E5_SMALL,
  type EmbeddingProfile,
  PROFILES,
  fingerprint,
  profileByName,
} from "@okfmono/okf-embeddings/profile";
import { fuse, rankRelated, rankSemantic } from "@okfmono/okf-embeddings/rank";
import { reconcile } from "@okfmono/okf-embeddings/reconcile";
import { createSemantic } from "@okfmono/okf-embeddings/service";
import { openStore } from "@okfmono/okf-embeddings/store";
import { cleanUp, tempDir } from "../../../test-support/helpers";

/**
 * The embeddings without a model: the profile, the passages, the store, the
 * reconciliation, the ranking and the service, with the encoder of
 * `fakeEncoder()`. The model itself is tested in `model.test.ts`.
 */

afterAll(cleanUp);

const page = (pageId: string, title: string, text: string, bundle = "lamp") => ({
  bundle,
  pageId,
  title,
  text,
});
const PAGES = [
  page("care", "Care", "Wipe the shade with a dry cloth."),
  page("bulb", "Changing the bulb", "Unscrew the old bulb and fit a new one."),
  page("safety", "Safety", "Unplug the lamp before any work."),
];

describe("the profile", () => {
  it("is found by its name, and nothing else is", () => {
    expect(profileByName("multilingual-e5-small")).toBe(E5_SMALL);
    expect(profileByName("constructor")).toBeNull();
    expect(profileByName("")).toBeNull();
    expect(Object.keys(E5_SMALL.files)).toContain(E5_SMALL.model);
  });

  it("of every model is complete, and no two share a fingerprint", () => {
    for (const [name, profile] of Object.entries(PROFILES)) {
      expect(profile.id).toBe(name);
      expect(Object.keys(profile.files)).toContain(profile.model);
      expect(profile.revision).toMatch(/^[0-9a-f]{40}$/);
      for (const file of Object.values(profile.files)) {
        expect(file.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(file.bytes).toBeGreaterThan(0);
      }
    }
    const all = Object.values(PROFILES);
    expect(new Set(all.map(fingerprint)).size).toBe(all.length);
  });

  it("has a fingerprint that changes with anything of it", () => {
    const print = fingerprint(E5_SMALL);
    expect(print).toMatch(/^[0-9a-f]{64}$/);
    expect(fingerprint({ ...E5_SMALL })).toBe(print);
    expect(fingerprint({ ...E5_SMALL, queryPrefix: "q: " })).not.toBe(print);
    expect(fingerprint({ ...E5_SMALL, revision: "0".repeat(40) })).not.toBe(print);
  });

  it("keeps its fingerprint when only the bound of related pages changes", () => {
    expect(fingerprint({ ...E5_SMALL, relatedFrom: 0.5 })).toBe(fingerprint(E5_SMALL));
    // The vectors of a server in use were stored under this one.
    expect(fingerprint(E5_SMALL)).toBe(
      "1590d8a8355c6823cf59f3c6edc7bbcf4ed5c0e99f5ce05ca8f985885b221f4d",
    );
  });
});

describe("a vector", () => {
  it("is checked before it is stored", () => {
    const good = normalize(new Float32Array([3, 4]));
    expect(checkVector(good, 2)).toBe(good);
    expect(() => checkVector(good, 3)).toThrow(BadVector);
    expect(() => checkVector(new Float32Array([0, 0]), 2)).toThrow(BadVector);
    expect(() => checkVector(new Float32Array([1, 1]), 2)).toThrow(BadVector);
    expect(() => checkVector(new Float32Array([Number.NaN, 1]), 2)).toThrow(BadVector);
  });

  it("of the test encoder is the same for the same text and close for shared words", async () => {
    const e = fakeEncoder();
    const [a, b, c] = await e.encodePassages([
      "Wipe the shade",
      "wipe the shade!",
      "Unplug the lamp",
    ]);
    const dot = (x: Float32Array, y: Float32Array) => x.reduce((s, v, i) => s + v * y[i], 0);
    expect(dot(a, b)).toBeCloseTo(1, 5);
    expect(dot(a, c)).toBeLessThan(dot(a, b));
    expect((await e.encodePassages([""]))[0]).toHaveLength(64);
  });
});

describe("the passages of a page", () => {
  it("a page that fits is one passage with the title in front", async () => {
    const [only, ...rest] = await passagesOf(PAGES[0], fakeEncoder());
    expect(rest).toEqual([]);
    expect(only).toMatchObject({ ordinal: 0, start: 0 });
    expect(only.input).toBe("Care\nWipe the shade with a dry cloth.");
    expect(only.hash).toBe(createHash("sha256").update(only.input).digest("hex"));
  });

  it("a long page is cut at sentences into pieces that fit, each findable in the page", async () => {
    const e = fakeEncoder(64, 24);
    const sentences = Array.from(
      { length: 12 },
      (_, i) => `Step ${i} asks for the small tool.`,
    );
    const long = page("long", "Assembly", sentences.join(" ") + "\n\nA last paragraph here.");
    const passages = await passagesOf(long, e);
    expect(passages.length).toBeGreaterThan(2);
    expect(passages.map((p) => p.ordinal)).toEqual(passages.map((_, i) => i));
    const counts = await e.countTokens(passages.map((p) => p.input));
    expect(Math.max(...counts)).toBeLessThanOrEqual(24);
    for (const p of passages) {
      const body = p.input.slice("Assembly\n".length);
      expect(long.text.slice(p.start, p.start + body.length)).toBe(body);
    }
    // Nothing of the page is lost.
    const words = (s: string) => s.match(/\S+/g)!;
    expect(passages.flatMap((p) => words(p.input.slice("Assembly\n".length)))).toEqual(
      words(long.text),
    );
    expect(await passagesOf(long, e)).toEqual(passages);
  });

  it("a sentence longer than the model takes is cut at words", async () => {
    const e = fakeEncoder(64, 24);
    const endless = page("x", "T", Array.from({ length: 90 }, (_, i) => `w${i}`).join(" "));
    const passages = await passagesOf(endless, e);
    expect(passages.length).toBeGreaterThan(3);
    const counts = await e.countTokens(passages.map((p) => p.input));
    expect(Math.max(...counts)).toBeLessThanOrEqual(24);
    expect(passages.flatMap((p) => p.input.slice(2).match(/\S+/g)!)).toHaveLength(90);
  });
});

describe("the store and the reconciliation", () => {
  it("embeds every page once, nothing on a second run, and one page after a change", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    const first = await reconcile({ pages: PAGES, stamp: "one", store, encoder: e });
    expect(first).toMatchObject({
      pages: 3,
      passages: 3,
      encoded: 3,
      removed: 0,
      complete: true,
    });
    expect(store.state()).toEqual({ stamp: "one", complete: true });
    expect(store.pages()).toBe(3);

    const second = await reconcile({ pages: PAGES, stamp: "two", store, encoder: e });
    expect(second).toMatchObject({ encoded: 0, complete: true });
    expect(store.state()).toEqual({ stamp: "two", complete: true });

    const changed = [PAGES[0], { ...PAGES[1], text: "Fit a new bulb." }];
    const third = await reconcile({ pages: changed, stamp: "three", store, encoder: e });
    expect(third).toMatchObject({ pages: 2, encoded: 1, removed: 1 });
    expect(store.pages()).toBe(2);
    expect(store.matrix().rows.map((r) => r.pageId)).toEqual(["bulb", "care"]);
    store.close();
  });

  it("does not cut a page again whose title and text are unchanged", async () => {
    const e = fakeEncoder();
    let counted = 0;
    const counting = {
      ...e,
      countTokens: (texts: string[]) => {
        counted += texts.length;
        return e.countTokens(texts);
      },
    };
    const store = openStore(":memory:", "print-a", e.dimensions);
    await reconcile({ pages: PAGES, stamp: "one", store, encoder: counting });
    expect(counted).toBeGreaterThan(0);

    counted = 0;
    const second = await reconcile({ pages: PAGES, stamp: "two", store, encoder: counting });
    expect(second).toMatchObject({ pages: 3, passages: 3, encoded: 0, complete: true });
    expect(counted).toBe(0);

    // A changed title is a changed input: that page alone is cut and encoded.
    const renamed = [{ ...PAGES[0], title: "Another title" }, PAGES[1], PAGES[2]];
    const third = await reconcile({ pages: renamed, stamp: "three", store, encoder: counting });
    expect(third).toMatchObject({ pages: 3, encoded: 1 });
    expect(counted).toBe(2);
    store.close();
  });

  it("cuts the pages of a store without text hashes once and notes them", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    const [vector] = await e.encodePassages(["anything"]);
    const [passage] = await passagesOf(PAGES[0], e);
    // As a store wrote it before it knew the hash of the text.
    store.replacePage(PAGES[0].bundle, PAGES[0].pageId, [{ ...passage, vector }]);
    expect(store.textHashOf(PAGES[0].bundle, PAGES[0].pageId)).toBeNull();
    const first = await reconcile({ pages: [PAGES[0]], stamp: "one", store, encoder: e });
    expect(first).toMatchObject({ encoded: 0, complete: true });
    expect(store.textHashOf(PAGES[0].bundle, PAGES[0].pageId)).not.toBeNull();
    store.close();
  });

  it("takes the vector of the same text from another page: a renamed bundle embeds nothing", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    await reconcile({ pages: PAGES, stamp: "one", store, encoder: e });
    const moved = PAGES.map((p) => ({ ...p, bundle: "lamp-2" }));
    const result = await reconcile({ pages: moved, stamp: "two", store, encoder: e });
    expect(result).toMatchObject({ encoded: 0, removed: 3, complete: true });
    expect(store.matrix().rows.every((r) => r.bundle === "lamp-2")).toBe(true);
    store.close();
  });

  it("a stop in the middle stays incomplete and the next run goes on", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    let seen = 0;
    const stopped = await reconcile({
      pages: PAGES,
      stamp: "one",
      store,
      encoder: e,
      progress: (n) => (seen = n),
      cancelled: () => seen >= 1,
    });
    expect(stopped.complete).toBe(false);
    expect(store.state()).toEqual({ stamp: "one", complete: false });
    const resumed = await reconcile({ pages: PAGES, stamp: "one", store, encoder: e });
    expect(resumed).toMatchObject({ encoded: 2, complete: true });
    store.close();
  });

  it("keeps fingerprints apart and drops the others once it is complete", async () => {
    const dir = tempDir("vectors");
    const file = path.join(dir, "semantic", "vectors.sqlite");
    const e = fakeEncoder();
    const a = openStore(file, "print-a", e.dimensions);
    await reconcile({ pages: PAGES, stamp: "one", store: a, encoder: e });
    a.close();
    const b = openStore(file, "print-b", e.dimensions);
    expect(b.pages()).toBe(0);
    expect(b.state()).toBeNull();
    expect(b.vectorOf((await passagesOf(PAGES[0], e))[0].hash)).toBeNull();
    await reconcile({ pages: PAGES, stamp: "one", store: b, encoder: e });
    b.close();
    const again = openStore(file, "print-a", e.dimensions);
    expect(again.pages()).toBe(0);
    again.close();
  });

  it("rejects a vector of the wrong length", () => {
    const store = openStore(":memory:", "print-a", 64);
    expect(() =>
      store.replacePage("lamp", "care", [
        { ordinal: 0, start: 0, hash: "h", vector: normalize(new Float32Array([1, 2])) },
      ]),
    ).toThrow(BadVector);
    expect(store.pages()).toBe(0);
    store.close();
  });
});

describe("the ranking", () => {
  it("finds the closest pages as an exhaustive comparison does, a page by its best passage", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    await reconcile({ pages: PAGES, stamp: "one", store, encoder: e });
    const matrix = store.matrix();
    const query = await e.encodeQuery("how to wipe the shade");
    const ranked = rankSemantic(query, matrix, () => true, 10);
    expect(ranked[0].pageId).toBe("care");
    const brute = await Promise.all(
      PAGES.map(async (p) => {
        const [v] = await e.encodePassages([(await passagesOf(p, e))[0].input]);
        return { pageId: p.pageId, score: v.reduce((s, x, i) => s + x * query[i], 0) };
      }),
    );
    brute.sort((x, y) => y.score - x.score || (x.pageId < y.pageId ? -1 : 1));
    expect(ranked.map((r) => r.pageId)).toEqual(brute.map((b) => b.pageId));
    expect(ranked[0].score).toBeCloseTo(brute[0].score, 5);
    store.close();
  });

  it("never returns a page that is not allowed, and keeps to the limit", async () => {
    const e = fakeEncoder();
    const store = openStore(":memory:", "print-a", e.dimensions);
    await reconcile({ pages: PAGES, stamp: "one", store, encoder: e });
    const query = await e.encodeQuery("wipe the shade");
    const without = rankSemantic(query, store.matrix(), (_, id) => id !== "care", 10);
    expect(without.map((r) => r.pageId)).not.toContain("care");
    expect(rankSemantic(query, store.matrix(), () => true, 1)).toHaveLength(1);
    expect(rankSemantic(new Float32Array(3), store.matrix(), () => true, 5)).toEqual([]);
    store.close();
  });

  it("finds the pages related to a page by the mean of their passages", () => {
    const row = (pageId: string, bundle = "lamp") => ({ bundle, pageId, start: 0 });
    const matrix = {
      dimensions: 2,
      rows: [row("a"), row("a"), row("b"), row("c"), row("d"), row("a", "other")],
      // The mean of the two passages of a points between them, where b lies.
      data: new Float32Array([1, 0, 0, 1, Math.SQRT1_2, Math.SQRT1_2, 1, 0, -1, 0, 0.6, 0.8]),
    };
    const a = { bundle: "lamp", pageId: "a" };
    const ids = (allowed: (b: string, p: string) => boolean, limit = 9, from = 0.5) =>
      rankRelated(a, matrix, allowed, limit, from).map((r) => `${r.bundle}/${r.pageId}`);
    // Not the page itself, and not d, which is too far; a page of the same id elsewhere counts.
    expect(ids(() => true)).toEqual(["lamp/b", "other/a", "lamp/c"]);
    expect(ids(() => true, 1)).toEqual(["lamp/b"]);
    expect(ids(() => true, 9, 0.9)).toEqual(["lamp/b", "other/a"]);
    expect(ids((bundle, id) => bundle === "lamp" && id !== "b")).toEqual(["lamp/c"]);
    expect(rankRelated({ bundle: "lamp", pageId: "x" }, matrix, () => true, 9, 0)).toEqual([]);
  });

  it("fuses two lists by reciprocal rank", () => {
    // b is second and first: 1/62 + 1/61; a is first and third: 1/61 + 1/63.
    expect(
      fuse([
        ["a", "b", "c"],
        ["b", "d", "a"],
      ]),
    ).toEqual(["b", "a", "d", "c"]);
    expect(fuse([["x"], []])).toEqual(["x"]);
    expect(
      fuse([
        ["m", "n"],
        ["n", "m"],
      ]),
    ).toEqual(["m", "n"]);
  });
});

describe("the files of a model", () => {
  const body = Buffer.from("weights");
  const small: EmbeddingProfile = {
    ...E5_SMALL,
    id: "tiny",
    files: {
      "onnx/model.onnx": {
        bytes: body.length,
        sha256: createHash("sha256").update(body).digest("hex"),
      },
    },
    model: "onnx/model.onnx",
  };
  const serve = (content: Buffer, status = 200) => {
    const calls: string[] = [];
    const get = (async (url: string | URL | Request) => {
      calls.push(String(url));
      return new Response(status === 200 ? new Uint8Array(content) : null, { status });
    }) as typeof fetch;
    return { calls, get };
  };

  it("are fetched from the revision of the profile, checked and kept", async () => {
    const dir = tempDir("models");
    const { calls, get } = serve(body);
    const target = await ensureModelFiles(small, dir, { download: true, fetch: get });
    expect(target).toBe(path.join(dir, "tiny"));
    expect(calls).toEqual([
      `https://huggingface.co/${small.source}/resolve/${small.revision}/onnx/model.onnx`,
    ]);
    expect(fs.readFileSync(path.join(target, "onnx", "model.onnx"))).toEqual(body);
    // A second time nothing is fetched, also with fetching off.
    await ensureModelFiles(small, dir, { download: false, fetch: get });
    expect(calls).toHaveLength(1);
  });

  it("are refused with another digest, when too long, on an error, or with fetching off", async () => {
    const dir = tempDir("models-bad");
    const file = path.join(dir, "tiny", "onnx", "model.onnx");
    for (const get of [
      serve(Buffer.from("weightz")).get,
      serve(Buffer.from("weights and more")).get,
      serve(body, 404).get,
    ]) {
      await expect(
        ensureModelFiles(small, dir, { download: true, fetch: get }),
      ).rejects.toBeInstanceOf(ModelUnavailable);
      expect(fs.existsSync(file)).toBe(false);
      expect(fs.readdirSync(path.dirname(file))).toEqual([]);
    }
    await expect(ensureModelFiles(small, dir, { download: false })).rejects.toBeInstanceOf(
      ModelUnavailable,
    );
  });
});

describe("the service", () => {
  const make = (index: () => { stamp: string; pages: typeof PAGES }, broken = false) => {
    const dir = tempDir("service");
    const lines: string[] = [];
    const body = Buffer.from("weights");
    const profile: EmbeddingProfile = {
      ...E5_SMALL,
      id: "tiny",
      dimensions: 64,
      files: {
        "model.onnx": {
          bytes: body.length,
          sha256: createHash("sha256").update(body).digest("hex"),
        },
      },
      model: "model.onnx",
    };
    if (!broken) {
      fs.mkdirSync(path.join(dir, "models", "tiny"), { recursive: true });
      fs.writeFileSync(path.join(dir, "models", "tiny", "model.onnx"), body);
    }
    const semantic = createSemantic({
      profile,
      models: path.join(dir, "models"),
      vectors: path.join(dir, "semantic", "vectors.sqlite"),
      download: false,
      index: () => {
        const i = index();
        return { ...i, total: i.pages.length };
      },
      encoder: async () => fakeEncoder(64),
      log: (line) => lines.push(line),
    });
    return { semantic, lines, dir };
  };

  it("ranks once the vectors match the index, and not before", async () => {
    const { semantic, lines } = make(() => ({ stamp: "one", pages: PAGES }));
    expect(semantic.status()).toMatchObject({ model: "tiny", state: "indexing", pages: 0 });
    expect(await semantic.rank("wipe the shade", () => true, 5)).toBeNull();
    semantic.schedule();
    semantic.schedule();
    await semantic.idle();
    expect(semantic.status()).toEqual({
      model: "tiny",
      state: "ready",
      pages: 3,
      total: 3,
      error: null,
    });
    const ranked = await semantic.rank("wipe the shade", () => true, 5);
    expect(ranked![0]).toMatchObject({ bundle: "lamp", pageId: "care", start: 0 });
    expect(lines.join("\n")).toContain("tiny ready: 3 pages");
    semantic.close();
  });

  it("answers null while the index is newer than the vectors, and catches up", async () => {
    let stamp = "one";
    let pages = PAGES;
    const { semantic } = make(() => ({ stamp, pages }));
    semantic.schedule();
    await semantic.idle();
    stamp = "two";
    pages = PAGES.slice(0, 2);
    // The removed page can not come back from the old vectors.
    expect(await semantic.rank("unplug the lamp", () => true, 5)).toBeNull();
    expect(semantic.related({ bundle: "lamp", pageId: "care" }, () => true, 5)).toBeNull();
    await semantic.idle();
    const ranked = await semantic.rank("unplug the lamp", () => true, 5);
    expect(ranked!.map((r) => r.pageId)).not.toContain("safety");
    expect(semantic.status()).toMatchObject({ state: "ready", pages: 2, total: 2 });
    semantic.close();
  });

  it("is unavailable without the files of the model, names no path, and tries again", async () => {
    const { semantic, lines, dir } = make(() => ({ stamp: "one", pages: PAGES }), true);
    semantic.schedule();
    await semantic.idle();
    const status = semantic.status();
    expect(status.state).toBe("unavailable");
    expect(status.error).toContain("model.onnx");
    expect(status.error).not.toContain(dir);
    expect(await semantic.rank("wipe", () => true, 5)).toBeNull();
    expect(lines).toHaveLength(1);
    fs.mkdirSync(path.join(dir, "models", "tiny"), { recursive: true });
    fs.writeFileSync(path.join(dir, "models", "tiny", "model.onnx"), "weights");
    semantic.schedule();
    await semantic.idle();
    expect(semantic.status().state).toBe("ready");
    semantic.close();
  });
});
