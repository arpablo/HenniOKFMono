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
  /**
   * How the vector of a text comes from the vectors of its tokens: their mean,
   * the vector of the first token, or `own` when the graph of the model gives
   * the vector of the text itself, as its output `sentence_embedding`.
   */
  pooling: "mean" | "cls" | "own";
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

/**
 * Snowflake Arctic Embed M 2.0, quantized, from the repository of its maker.
 * It takes up to 8,192 tokens. 512 keep the memory of a batch small and the
 * passages comparable with those of the other profiles.
 */
export const ARCTIC_M: EmbeddingProfile = {
  id: "snowflake-arctic-embed-m-v2.0",
  source: "Snowflake/snowflake-arctic-embed-m-v2.0",
  revision: "95c2741480856aa9666782eb4afe11959938017f",
  upstream: "Snowflake/snowflake-arctic-embed-m-v2.0",
  files: {
    "config.json": {
      bytes: 971,
      sha256: "2e0b386e7a826903b06c301f8d4dde2ac6279f7ccd3ea11f3911019a1ee0bc05",
    },
    "special_tokens_map.json": {
      bytes: 964,
      sha256: "8c785abebea9ae3257b61681b4e6fd8365ceafde980c21970d001e834cf10835",
    },
    "tokenizer.json": {
      bytes: 17083009,
      sha256: "f1cc44ad7faaeec47241864835473fd5403f2da94673f3f764a77ebcb0a803ec",
    },
    "tokenizer_config.json": {
      bytes: 1340,
      sha256: "6f00514620aff01ba8b7291b2394e98daca5be264cb743805232d9ae27494b2a",
    },
    "onnx/model_quantized.onnx": {
      bytes: 310916060,
      sha256: "03d923bb1850ebdccb068e2f3abd8aa43fe81c50d07d037ef103fe3d0fb78e3b",
    },
  },
  model: "onnx/model_quantized.onnx",
  dimensions: 768,
  maxTokens: 512,
  pooling: "own",
  queryPrefix: "query: ",
  passagePrefix: "",
  relatedFrom: 0.48,
};

/**
 * BGE-M3, its dense vectors only, as the quantized ONNX export for
 * Transformers.js. It wants nothing before a text. The limit of 512 tokens
 * has the reason of `ARCTIC_M`.
 */
export const BGE_M3: EmbeddingProfile = {
  id: "bge-m3",
  source: "Xenova/bge-m3",
  revision: "4de13258303883538bd53b696b452bf8099f0858",
  upstream: "BAAI/bge-m3",
  files: {
    "config.json": {
      bytes: 770,
      sha256: "734a79bf12d388c1467a4e3ab625f45de7f6906cffcfb93a1eca1787504bed95",
    },
    "special_tokens_map.json": {
      bytes: 964,
      sha256: "8c785abebea9ae3257b61681b4e6fd8365ceafde980c21970d001e834cf10835",
    },
    "tokenizer.json": {
      bytes: 17082821,
      sha256: "6710678b12670bc442b99edc952c4d996ae309a7020c1fa0096dd245c2faf790",
    },
    "tokenizer_config.json": {
      bytes: 1173,
      sha256: "7e4c1cc848840aeccdd763458c18dd525eb0f795c992e00ebe9c28554e7db2d4",
    },
    "onnx/model_quantized.onnx": {
      bytes: 569694530,
      sha256: "0826f8c1ab9edf1801db86c61919d4d108e8bfc0b809ec823ad366882ff0b77d",
    },
  },
  model: "onnx/model_quantized.onnx",
  dimensions: 1024,
  maxTokens: 512,
  pooling: "cls",
  queryPrefix: "",
  passagePrefix: "",
  relatedFrom: 0.62,
};

/** The profiles the package ships, by name. */
export const PROFILES: Readonly<Record<string, EmbeddingProfile>> = {
  [E5_SMALL.id]: E5_SMALL,
  [ARCTIC_M.id]: ARCTIC_M,
  [BGE_M3.id]: BGE_M3,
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
