/**
 * Starts the MCP server of a built app over stdio, as an agent does, and
 * lists its tools. It proves that the binary runs as plain Node and loads
 * the native module of SQLite on this system.
 *
 *   node scripts/smoke-mcp.mjs <binary of the app> <mcp-stdio.cjs>
 */

/* global console, process */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const [command, script] = process.argv.slice(2);
if (!command || !script) {
  console.error("Usage: node scripts/smoke-mcp.mjs <binary> <mcp-stdio.cjs>");
  process.exit(2);
}
const data = fs.mkdtempSync(path.join(os.tmpdir(), "okf-mcp-"));
const transport = new StdioClientTransport({
  command,
  args: [script],
  env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OKF_DATA: data },
  stderr: "inherit",
});
const client = new Client({ name: "smoke", version: "0.0.0" });
await client.connect(transport);
const tools = (await client.listTools()).tools.map((t) => t.name);
await client.callTool({ name: "list_bundles", arguments: {} });
await client.close();
fs.rmSync(data, { recursive: true, force: true });
if (!tools.includes("list_bundles") || tools.includes("comment_on_page")) {
  console.error("Unexpected tools:", tools.join(" "));
  process.exit(1);
}
console.log(`MCP over stdio: ${tools.length} tools`);
