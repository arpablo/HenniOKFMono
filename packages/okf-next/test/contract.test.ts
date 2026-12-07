import { describe, expect, it } from "vitest";
import { z } from "zod";
import { agentInstructions, keyVariable } from "@okfmono/okf-mcp/agents";
import { StyleInput } from "@okfmono/okf-styles/style";
import {
  baseAddress,
  renderLlmsTxt,
  searchParameters,
  sharedRoutes,
  toOpenApi,
} from "../src/contract";

describe("the own address", () => {
  it("follows forwarded host and protocol only when they can be one", () => {
    const plain = new Request("http://localhost:3380/llms.txt");
    expect(baseAddress(plain)).toBe("http://localhost:3380");
    const forwarded = new Request("http://localhost:3380/x", {
      headers: { "x-forwarded-host": "docs.example.org", "x-forwarded-proto": "https" },
    });
    expect(baseAddress(forwarded)).toBe("https://docs.example.org");
    const bad = new Request("http://localhost:3380/x", {
      headers: { "x-forwarded-host": "evil.org/<script>", "x-forwarded-proto": "https" },
    });
    expect(baseAddress(bad)).toBe("http://localhost:3380");
    const scheme = new Request("http://localhost:3380/x", {
      headers: { "x-forwarded-proto": "javascript" },
    });
    expect(baseAddress(scheme)).toBe("http://localhost:3380");
  });
});

describe("llms.txt", () => {
  it("has a heading, a summary, the intro and sections of links; an empty section is left out", () => {
    const text = renderLlmsTxt({
      title: "Name",
      summary: "One sentence.",
      intro: "\nMore.\n",
      sections: [
        { heading: "A", links: [{ label: "L", href: "https://x/y", note: "why" }] },
        { heading: "Empty", links: [] },
      ],
    });
    expect(text).toBe(
      "# Name\n\n> One sentence.\n\nMore.\n\n## A\n\n- [L](https://x/y): why\n",
    );
  });
});

describe("the OpenAPI document", () => {
  const doc = toOpenApi({
    title: "T",
    version: "1",
    description: "D",
    serverUrl: "https://x",
    securityDescription: "S",
    routes: [
      ...sharedRoutes(StyleInput),
      {
        method: "get",
        path: "/api/search",
        operationId: "search",
        summary: "Search",
        secured: false,
        parameters: searchParameters(),
        responses: { "200": { description: "hits" } },
      },
    ],
  }) as {
    openapi: string;
    security: unknown[];
    paths: Record<string, Record<string, Record<string, unknown>>>;
  };

  it("is OpenAPI 3.1 with a bearer token and a server", () => {
    expect(doc.openapi).toBe("3.1.0");
    expect(doc.security).toEqual([{ bearer: [] }]);
  });

  it("lifts the token for open routes and describes the inputs as JSON Schema", () => {
    expect(doc.paths["/api/search"].get.security).toEqual([]);
    expect(doc.paths["/mcp"].post.security).toBeUndefined();
    const params = doc.paths["/api/search"].get.parameters as {
      name: string;
      schema: unknown;
    }[];
    expect(params.find((p) => p.name === "q")?.schema).toEqual({
      type: "string",
      maxLength: 200,
    });
    expect(params.find((p) => p.name === "tier")?.schema).toMatchObject({
      enum: expect.any(Array),
    });
    const body = doc.paths["/api/styles/{id}"].put.requestBody as {
      content: Record<string, { schema: { properties: Record<string, unknown> } }>;
    };
    expect(Object.keys(body.content["application/json"].schema.properties)).toEqual([
      "name",
      "base",
      "values",
    ]);
  });

  it("joins several methods of one path", () => {
    expect(Object.keys(doc.paths["/api/style"]).sort()).toEqual(["get", "put"]);
    expect(Object.keys(doc.paths["/mcp"]).sort()).toEqual(["delete", "get", "post"]);
  });

  it("names every operation once", () => {
    const ids = Object.values(doc.paths).flatMap((p) =>
      Object.values(p).map((o) => o.operationId),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("describes a schema without its transform", () => {
    const made = toOpenApi({
      title: "T",
      version: "1",
      description: "D",
      serverUrl: "https://x",
      securityDescription: "S",
      routes: [
        {
          method: "put",
          path: "/x",
          operationId: "x",
          summary: "x",
          requestBody: { schema: z.object({ n: z.string().transform(Number) }) },
          responses: { "200": { description: "ok" } },
        },
      ],
    });
    expect(JSON.stringify(made)).toContain('"n":{"type":"string"}');
  });
});

describe("the instructions for agents", () => {
  const text = agentInstructions({
    name: "Viewer",
    base: "https://docs.example.org",
    serverName: "okf-bundle-viewer",
  });

  it("put the address, the server name and the key variable in", () => {
    expect(keyVariable("okf-bundle-viewer")).toBe("OKF_BUNDLE_VIEWER_KEY");
    expect(text).toContain("https://docs.example.org/mcp");
    expect(text).toContain(
      'claude mcp add --scope user --transport http okf-bundle-viewer https://docs.example.org/mcp --header "Authorization: Bearer $OKF_BUNDLE_VIEWER_KEY"',
    );
    expect(text).toContain('"Bearer ${OKF_BUNDLE_VIEWER_KEY}"');
    expect(text).toContain("--bearer-token-env-var OKF_BUNDLE_VIEWER_KEY");
  });

  it("name every tool of the server", () => {
    for (const tool of [
      "list_bundles",
      "search",
      "bundle_outline",
      "read_page",
      "page_links",
      "list_tags",
      "pages_with_tag",
      "list_comments",
      "get_comment",
      "reply_to_comment",
      "comment_on_page",
    ]) {
      expect(text).toContain(`\`${tool}\``);
    }
  });
});
