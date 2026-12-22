import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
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

describe("the state for MCP", () => {
  afterEach(() => {
    vi.doUnmock("@okfmono/okf-embeddings/service");
    vi.unstubAllEnvs();
    vi.resetModules();
    cleanUp();
  });

  it("is right at the first question of a route that loads the module anew", async () => {
    vi.stubEnv("OKF_EMBEDDING_MODEL", "multilingual-e5-small");
    vi.stubEnv("OKF_DATA", tempDir("semantic-state"));
    const schedule = vi.fn();
    vi.doMock("@okfmono/okf-embeddings/service", () => ({
      createSemantic: () => ({ schedule, status: () => ({ state: "ready" }) }),
    }));
    // The library starts it, as after a restart.
    vi.resetModules();
    const library = await import("../src/lib/semantic");
    library.scheduleSemantic();
    expect(library.mcpSemantic.state()).toBe("indexing");
    await vi.waitFor(() => expect(schedule).toHaveBeenCalled());
    // Next.js loads the module once more for the route of MCP.
    vi.resetModules();
    const route = await import("../src/lib/semantic");
    expect(route.mcpSemantic).not.toBe(library.mcpSemantic);
    expect(route.mcpSemantic.state()).toBe("ready");
  });
});
