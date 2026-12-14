import { describe, expect, it } from "vitest";
import { readSemanticConfig } from "../src/lib/semantic";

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
