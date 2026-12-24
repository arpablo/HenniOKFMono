import path from "node:path";
import { type Encoder, checkVector, normalize } from "./encoder";
import type { EmbeddingProfile } from "./profile";

/**
 * The encoder of a profile on Transformers.js and ONNX Runtime for Node.
 * The library is imported only here and only when an encoder is made, so
 * an application without a model loads none of it. It reads the files from
 * `<directory>/<profile id>/` and never from the network. The runtime
 * computes outside the thread of JavaScript; one input batch runs at a time.
 */

export type TransformersEncoderOptions = {
  /** The threads of one inference; 2 by default, so that a server keeps answering. */
  threads?: number;
};

type Tensor = { dims: number[]; data: ArrayLike<number | bigint> };

/** The mean of the vectors of the tokens that are no padding, for each text. */
function meanPool(hidden: Tensor, mask: Tensor): Float32Array[] {
  const [texts, tokens, dimensions] = hidden.dims;
  const out: Float32Array[] = [];
  for (let t = 0; t < texts; t++) {
    const v = new Float32Array(dimensions);
    let count = 0;
    for (let k = 0; k < tokens; k++) {
      if (Number(mask.data[t * tokens + k]) === 0) continue;
      count++;
      const base = (t * tokens + k) * dimensions;
      for (let i = 0; i < dimensions; i++) v[i] += Number(hidden.data[base + i]);
    }
    if (count > 0) for (let i = 0; i < dimensions; i++) v[i] /= count;
    out.push(normalize(v));
  }
  return out;
}

/** The rows of a tensor, each of the length one. */
function rowsOf(vectors: Tensor): Float32Array[] {
  const [texts, dimensions] = vectors.dims;
  return Array.from({ length: texts }, (_, t) =>
    normalize(
      Float32Array.from({ length: dimensions }, (_, i) =>
        Number(vectors.data[t * dimensions + i]),
      ),
    ),
  );
}

/** The vector of the first token of each text; the tokenizer pads behind the text. */
function firstToken(hidden: Tensor): Float32Array[] {
  const [texts, tokens, dimensions] = hidden.dims;
  return Array.from({ length: texts }, (_, t) => {
    const base = t * tokens * dimensions;
    return normalize(
      Float32Array.from({ length: dimensions }, (_, i) => Number(hidden.data[base + i])),
    );
  });
}

/** The vector of each text from what the model gives, as the profile says. */
function pool(
  pooling: EmbeddingProfile["pooling"],
  output: Record<string, unknown>,
  mask: Tensor,
): Float32Array[] {
  switch (pooling) {
    case "mean":
      return meanPool(output.last_hidden_state as Tensor, mask);
    case "cls":
      return firstToken(output.last_hidden_state as Tensor);
    case "own":
      return rowsOf(output.sentence_embedding as Tensor);
  }
}

/** Loads the model of a profile from the models directory. */
export async function transformersEncoder(
  profile: EmbeddingProfile,
  directory: string,
  options: TransformersEncoderOptions = {},
): Promise<Encoder> {
  const { env, AutoTokenizer, AutoModel } = await import("@huggingface/transformers");
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = directory.endsWith(path.sep) ? directory : directory + path.sep;
  const subfolder = path.posix.dirname(profile.model);
  const base = path.posix.basename(profile.model, ".onnx");
  const quantized = base.endsWith("_quantized");
  const tokenizer = await AutoTokenizer.from_pretrained(profile.id, { local_files_only: true });
  const model = await AutoModel.from_pretrained(profile.id, {
    local_files_only: true,
    subfolder: subfolder === "." ? "" : subfolder,
    model_file_name: quantized ? base.slice(0, -"_quantized".length) : base,
    dtype: quantized ? "q8" : "fp32",
    session_options: { intraOpNumThreads: options.threads ?? 2, interOpNumThreads: 1 },
  });
  const tokenize = (texts: string[]) =>
    tokenizer(texts, { padding: true, truncation: true, max_length: profile.maxTokens });

  // One batch at a time: the model is one, and the memory of a batch adds up.
  let last: Promise<unknown> = Promise.resolve();
  const encode = (texts: string[]): Promise<Float32Array[]> => {
    const run = last.then(async () => {
      if (texts.length === 0) return [];
      const inputs = tokenize(texts);
      const output = await model(inputs);
      const vectors = pool(profile.pooling, output, inputs.attention_mask);
      return vectors.map((v) => checkVector(v, profile.dimensions));
    });
    last = run.catch(() => undefined);
    return run;
  };
  return {
    dimensions: profile.dimensions,
    maxTokens: profile.maxTokens,
    encodeQuery: async (text) => (await encode([profile.queryPrefix + text]))[0],
    encodePassages: (texts) => encode(texts.map((t) => profile.passagePrefix + t)),
    countTokens: async (texts) =>
      texts.map(
        (t) => (tokenizer.encode(profile.passagePrefix + t) as ArrayLike<number>).length,
      ),
  };
}
