import { describe, expect, it, vi } from "vitest";
import { closePages, readSemanticConfig } from "../src/lib/semantic";

/** The configuration of the semantic search from the environment. */
describe("the configuration of the semantic search", () => {
  it("is off without a model", () => {
    expect(readSemanticConfig({})).toBeNull();
    expect(readSemanticConfig({ OKF_EMBEDDING_MODEL: "  " })).toBeNull();
    // Fetching alone switches nothing on.
    expect(readSemanticConfig({ OKF_EMBEDDING_DOWNLOAD: "true" })).toBeNull();
  });

  it("names the model and fetches unless told not to", () => {
    expect(readSemanticConfig({ OKF_EMBEDDING_MODEL: " multilingual-e5-small " })).toEqual({
      model: "multilingual-e5-small",
      download: true,
    });
    expect(
      readSemanticConfig({ OKF_EMBEDDING_MODEL: "x", OKF_EMBEDDING_DOWNLOAD: "False" }),
    ).toEqual({ model: "x", download: false });
  });
});

describe("the pages close in meaning for a reader", () => {
  it("are none without a model, so that the search goes by words", async () => {
    vi.stubEnv("OKF_EMBEDDING_MODEL", "");
    expect(await closePages("shade", {})).toBeNull();
    vi.unstubAllEnvs();
  });
});
