import { createHash } from "node:crypto";

/**
 * What turns text into vectors. Every vector has the dimensions of the
 * profile and the length one, so that a dot product is the cosine.
 */
export type Encoder = {
  dimensions: number;
  /** The most tokens of one input. */
  maxTokens: number;
  /** The vector of a query; the encoder adds what its model wants before it. */
  encodeQuery(text: string): Promise<Float32Array>;
  /** The vectors of passages, in their order. */
  encodePassages(texts: string[]): Promise<Float32Array[]>;
  /** How many tokens each text has as a passage, the special tokens included. */
  countTokens(texts: string[]): Promise<number[]>;
};

/** Thrown for a vector that must not be stored or compared. */
export class BadVector extends Error {}

/** A vector of the right length, with finite numbers and the length one. */
export function checkVector(v: Float32Array, dimensions: number): Float32Array {
  if (v.length !== dimensions) {
    throw new BadVector(`A vector has ${v.length} numbers, not ${dimensions}.`);
  }
  let sum = 0;
  for (const x of v) {
    if (!Number.isFinite(x)) throw new BadVector("A vector holds a number that is not finite.");
    sum += x * x;
  }
  if (sum === 0) throw new BadVector("A vector is zero.");
  if (Math.abs(Math.sqrt(sum) - 1) > 1e-3) {
    throw new BadVector("A vector does not have the length one.");
  }
  return v;
}

/** Scales a vector to the length one, in place. */
export function normalize(v: Float32Array): Float32Array {
  let sum = 0;
  for (const x of v) sum += x * x;
  const length = Math.sqrt(sum);
  if (length > 0) for (let i = 0; i < v.length; i++) v[i] /= length;
  return v;
}

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * An encoder without a model, for tests: every word adds to a few places of
 * the vector that its hash chooses, so that texts sharing words lie close.
 * The same text gives the same vector on every machine. A token is a word.
 */
export function fakeEncoder(dimensions = 64, maxTokens = 512): Encoder {
  const encode = (text: string) => {
    const v = new Float32Array(dimensions);
    for (const word of wordsOf(text)) {
      const hash = createHash("sha256").update(word).digest();
      for (let i = 0; i < 4; i++) {
        v[hash.readUInt16BE(i * 2) % dimensions] += hash[8 + i] % 2 === 0 ? 1 : -1;
      }
    }
    // A text without words still needs a vector of the length one.
    if (v.every((x) => x === 0)) v[0] = 1;
    return normalize(v);
  };
  return {
    dimensions,
    maxTokens,
    encodeQuery: async (text) => encode(text),
    encodePassages: async (texts) => texts.map(encode),
    countTokens: async (texts) => texts.map((t) => wordsOf(t).length + 2),
  };
}
