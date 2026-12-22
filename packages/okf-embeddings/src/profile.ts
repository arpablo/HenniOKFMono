import { createHash } from "node:crypto";

/**
 * A model profile: everything the code must know about an embedding model.
 * The encoder reads nothing about a model from anywhere else, so another
 * model is another profile and no other code.
 */
export type EmbeddingProfile = {
  /** The name of the profile, and of its directory below the models directory. */
  id: string;
  /** The repository of the ONNX export on the model hub, `<owner>/<name>`. */
  source: string;
  /** The commit of that repository the files are taken from. */
  revision: string;
  /** The model the export was made from, for the reader of a status. */
  upstream: string;
  /** The files of the model by their path in the repository, with size and SHA-256. */
  files: Record<string, { bytes: number; sha256: string }>;
  /** The file of the graph, a key of `files`. */
  model: string;
  /** The length of a vector. */
  dimensions: number;
  /** The most tokens of one input, the special tokens included. */
  maxTokens: number;
  /** How the vector of a text comes from the vectors of its tokens. */
  pooling: "mean";
  /** What stands before a query and before a passage. */
  queryPrefix: string;
  passagePrefix: string;
  /**
   * The cosine of two pages from which they count as related. Models spread
   * their cosines differently, so the value belongs to the model. It changes
   * no vector and is not part of the fingerprint.
   */
  relatedFrom: number;
};

/**
 * Multilingual E5 Small as the quantized ONNX export for Transformers.js.
 * Revision, sizes and digests are those of the files that were run.
 */
export const E5_SMALL: EmbeddingProfile = {
  id: "multilingual-e5-small",
  source: "Xenova/multilingual-e5-small",
  revision: "761b726dd34fb83930e26aab4e9ac3899aa1fa78",
  upstream: "intfloat/multilingual-e5-small",
  files: {
    "config.json": {
      bytes: 658,
      sha256: "cb99455288675345e1a4f411438d5d0adbba5fbd3a67ea4fb03c015433b996c1",
    },
    "special_tokens_map.json": {
      bytes: 167,
      sha256: "d05497f1da52c5e09554c0cd874037a083e1dc1b9cfd48034d1c717f1afc07a7",
    },
    "tokenizer.json": {
      bytes: 17082730,
      sha256: "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
    },
    "tokenizer_config.json": {
      bytes: 443,
      sha256: "a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b",
    },
    "onnx/model_quantized.onnx": {
      bytes: 118308185,
      sha256: "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
    },
  },
  model: "onnx/model_quantized.onnx",
  dimensions: 384,
  maxTokens: 512,
  pooling: "mean",
  queryPrefix: "query: ",
  passagePrefix: "passage: ",
  relatedFrom: 0.88,
};

/** The profiles the package ships, by name. */
export const PROFILES: Readonly<Record<string, EmbeddingProfile>> = {
  [E5_SMALL.id]: E5_SMALL,
};

export function profileByName(name: string): EmbeddingProfile | null {
  return Object.hasOwn(PROFILES, name) ? PROFILES[name] : null;
}

/** Changes when `passagesOf()` cuts a page differently: old vectors no longer fit. */
export const SPLITTER_VERSION = 1;

/** Keys sorted at every level, so that the same profile gives the same text. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/**
 * What vectors may be compared: the SHA-256 of the profile and the version
 * of the splitter. A vector is stored under its fingerprint and never
 * compared with a query encoded under another one.
 */
export function fingerprint(profile: EmbeddingProfile): string {
  const vectors = Object.fromEntries(
    Object.entries(profile).filter(([key]) => key !== "relatedFrom"),
  );
  return createHash("sha256")
    .update(canonical({ profile: vectors, splitter: SPLITTER_VERSION }))
    .digest("hex");
}
