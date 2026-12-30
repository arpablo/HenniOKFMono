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

/**
 * A prompt that has an agent set up the MCP server of the app itself: the
 * template of the language of the app with the command, the script, the
 * environment and the entry of `mcpConfig` filled in.
 */
export function mcpPrompt(
  template: string,
  options: { command: string; script: string; data: string | null },
): string {
  const env = ["ELECTRON_RUN_AS_NODE=1"];
  if (options.data) env.push(`OKF_DATA=${options.data}`);
  const values: Record<string, string> = {
    command: options.command,
    script: options.script,
    env: env.join(", "),
    claude: [
      "claude mcp add okf-viewer --scope user",
      ...env.map((pair) => `-e ${quote(pair)}`),
      "--",
      quote(options.command),
      quote(options.script),
    ].join(" "),
    json: mcpConfig(options),
  };
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

/** A word for a shell, in double quotes when it holds more than letters, digits and . / - _ = */
function quote(word: string): string {
  return /^[\w./=-]+$/.test(word) ? word : `"${word.replace(/(["\\$`])/g, "\\$1")}"`;
}
