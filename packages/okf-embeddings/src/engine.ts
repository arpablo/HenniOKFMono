import manifest from "../package.json";

/**
 * What computes the vectors, for the reader of a status. It stands in a
 * module of its own, which loads nothing: naming the library must not load
 * it. The version is the one this package pins; a test compares it with the
 * version installed.
 */
export const ENGINE = {
  /** The library, its package on npm and its version. */
  name: "Transformers.js",
  package: "@huggingface/transformers",
  version: manifest.dependencies["@huggingface/transformers"],
  /** What runs the model below it. */
  runtime: "ONNX Runtime",
} as const;
