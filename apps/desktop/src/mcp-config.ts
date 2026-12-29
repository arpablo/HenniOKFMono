/**
 * The entry for the configuration of an MCP client, such as `.mcp.json` of
 * Claude Code: the binary of the app runs as plain Node
 * (`ELECTRON_RUN_AS_NODE=1`) with the script of the MCP server.
 */
export function mcpConfig(options: {
  command: string;
  script: string;
  /** `OKF_DATA` of the app, when it is not the default. */
  data: string | null;
}): string {
  const env: Record<string, string> = { ELECTRON_RUN_AS_NODE: "1" };
  if (options.data) env.OKF_DATA = options.data;
  return JSON.stringify(
    { mcpServers: { "okf-viewer": { command: options.command, args: [options.script], env } } },
    null,
    2,
  );
}
