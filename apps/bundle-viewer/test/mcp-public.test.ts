import { afterEach, expect, it, vi } from "vitest";
import { listBundles } from "@okfmono/okf-index/read";
import { configureScope } from "@okfmono/okf-index/scope";
import {
  asLibrary,
  configureVisibility,
  installAudience,
  setVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { configureMcpPublic } from "@okfmono/okf-next/mcp-public";
import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { cleanUp, makeBundle, tempDir } from "../../../test-support/helpers";
import { currentLibrary, resetLibrary } from "../src/lib/library";

/** MCP without a key (`OKF_MCP_PUBLIC=true`) sees the bundles a guest sees, no more. */

afterEach(() => {
  configureMcpPublic(false);
  configureScope(null);
  configureVisibility(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

it("lists only the bundles a guest sees to a request without a key", async () => {
  const root = makeBundle(
    {
      "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: Schedule.\n---\n# Docs',
      "schedule.md": "---\ntype: Thing\ntitle: Schedule\ndescription: Hours.\n---\n# Schedule",
    },
    "docs",
  );
  const data = tempDir("mcp-public");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  await currentLibrary();
  configureVisibility(data);
  installAudience();
  configureMcpPublic(true);
  const directory = asLibrary(() => listBundles())[0].directory;

  const route = mcpRoute({ name: "public", version: "1" });
  const call = async (name: string, args: Record<string, unknown>) => {
    const response = await route.POST(
      new Request("http://localhost/mcp", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name, arguments: args },
        }),
      }),
    );
    expect(response.status).toBe(200);
    return (await response.json()).result;
  };
  const listed = async () =>
    (await call("list_bundles", {})).structuredContent.bundles.map(
      (b: { bundle: string }) => b.bundle,
    );

  setVisibility(new Map([[visibilityKey(directory), "signed-in"]]));
  expect(await listed()).toEqual([]);
  expect((await call("read_page", { bundle: "docs", route: "schedule" })).isError).toBe(true);

  setVisibility(new Map([[visibilityKey(directory), "everyone"]]));
  expect(await listed()).toEqual(["docs"]);
  expect((await call("read_page", { bundle: "docs", route: "schedule" })).isError).toBeFalsy();
});
