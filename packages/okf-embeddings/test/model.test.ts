import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { passagesOf } from "@okfmono/okf-embeddings/passages";
import { PROFILES } from "@okfmono/okf-embeddings/profile";
import { transformersEncoder } from "@okfmono/okf-embeddings/transformers-encoder";

/**
 * The encoder with the real models. A profile is tested only where
 * `OKF_TEST_MODELS` names a directory that holds its files, such as in
 * `multilingual-e5-small/`: routine runs and CI fetch no weights.
 */
const models = process.env.OKF_TEST_MODELS ?? "";
const there = (p: { id: string; model: string }) =>
  models !== "" && fs.existsSync(path.join(models, p.id, p.model));

describe.each(Object.values(PROFILES))("the model $id", (profile) => {
  const it = there(profile) ? test : test.skip;

  it("encodes to unit vectors and ranks a passage in another language first", async () => {
    const e = await transformersEncoder(profile, models);
    const query = await e.encodeQuery("Wie entkalke ich die Maschine?");
    const passages = await e.encodePassages([
      "Descale the machine every three months with citric acid.",
      "The warranty covers two years.",
    ]);
    expect(query).toHaveLength(profile.dimensions);
    const dot = (a: Float32Array, b: Float32Array) => a.reduce((s, v, i) => s + v * b[i], 0);
    expect(dot(query, query)).toBeCloseTo(1, 3);
    expect(dot(query, passages[0])).toBeGreaterThan(dot(query, passages[1]));
    // The same text gives nearly the same vector, alone or in a batch: a quantized
    // model scales its numbers by the whole batch, so another text shifts them a little.
    const [alone] = await e.encodePassages(["The warranty covers two years."]);
    expect(dot(alone, passages[1])).toBeGreaterThan(0.98);
  }, 60_000);

  it("counts tokens with its tokenizer and cuts a long page to its limit", async () => {
    const e = await transformersEncoder(profile, models);
    const [short] = await e.countTokens(["hello world"]);
    expect(short).toBeGreaterThan(3);
    expect(short).toBeLessThan(12);
    const text = Array.from({ length: 200 }, (_, i) => `Schritt ${i} braucht Werkzeug.`).join(
      " ",
    );
    const passages = await passagesOf({ bundle: "b", pageId: "p", title: "Montage", text }, e);
    expect(passages.length).toBeGreaterThan(1);
    const counts = await e.countTokens(passages.map((p) => p.input));
    expect(Math.max(...counts)).toBeLessThanOrEqual(512);
    const vectors = await e.encodePassages(passages.map((p) => p.input));
    expect(vectors).toHaveLength(passages.length);
  }, 60_000);
});
