import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { ENGINE } from "@okfmono/okf-embeddings/engine";
import { E5_SMALL } from "@okfmono/okf-embeddings/profile";
import { de } from "../src/i18n/de";
import { en } from "../src/i18n/en";
import { closePages, readSemanticConfig, semanticStatus } from "../src/lib/semantic";
import { semanticRows } from "../src/lib/semantic-rows";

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

describe("the semantic search on the status page", () => {
  const ready = {
    model: E5_SMALL.id,
    state: "ready" as const,
    pages: 7,
    total: 9,
    error: null,
  };

  it("says that it is off and which variable switches it on", async () => {
    vi.stubEnv("OKF_EMBEDDING_MODEL", "");
    const rows = semanticRows(await semanticStatus(), en);
    vi.unstubAllEnvs();
    expect(rows).toEqual([
      {
        name: "State",
        value: "Off, the search goes by words",
        hint: "OKF_EMBEDDING_MODEL is not set",
      },
    ]);
  });

  it("names the library with its version, the model and the pages", () => {
    const rows = semanticRows(ready, de);
    expect(rows.map((r) => r.value)).toEqual([
      "An, bereit",
      `Transformers.js ${ENGINE.version}`,
      "intfloat/multilingual-e5-small",
      "7 von 9",
    ]);
  });

  it("gives the reason of a failure, and no pages while their number is unknown", () => {
    const rows = semanticRows(
      { model: "x", state: "unavailable", pages: 0, total: null, error: "No such model." },
      en,
    );
    expect(rows.map((r) => r.name)).toEqual(["State", "Library", "Model"]);
    expect(rows[0].hint).toMatchObject({ props: { lang: "en", children: "No such model." } });
    expect(rows[2].value).toBe("x");
  });
});
