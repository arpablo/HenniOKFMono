import { describe, expect, it } from "vitest";
import { clientAddress, isMcpPublic } from "../src/mcp-public";

/** The setting `OKF_MCP_PUBLIC` and the address a request without a key counts under. */

describe("MCP without a key", () => {
  it("opens only for `true`", () => {
    expect(isMcpPublic(undefined)).toBe(false);
    expect(isMcpPublic("")).toBe(false);
    expect(isMcpPublic("1")).toBe(false);
    expect(isMcpPublic(" True ")).toBe(true);
  });

  it("counts a request under the last forwarded address, then X-Real-IP", () => {
    const at = (headers: Record<string, string>) =>
      clientAddress(new Request("http://localhost/mcp", { headers }));
    expect(at({ "x-forwarded-for": "10.0.0.1, 192.0.2.7" })).toBe("192.0.2.7");
    expect(at({ "x-real-ip": "192.0.2.8" })).toBe("192.0.2.8");
    expect(at({})).toBe("unknown");
  });
});
