/** The texts of the desktop application in English; `de.ts` has the same keys. */
export const en = {
  file: "File",
  view: "View",
  go: "Go",
  back: "Back",
  forward: "Forward",
  openFolder: "Open Bundle Folder…",
  openZip: "Open Bundle Zip File…",
  closeBundle: "Close Bundle",
  ruleBundle: "Rule Bundle",
  noRuleBundle: "None loaded",
  rulesFolder: "Choose Rule Bundle Folder…",
  rulesZip: "Choose Rule Bundle Zip File…",
  removeRules: "Remove Rule Bundle",
  rulesLoaded: "The rules of this bundle count for every bundle you open.",
  mcpMenu: "Connect an Agent (MCP)…",
  mcpTitle: "Connect an agent",
  mcpText:
    "An agent such as Claude Code or Codex starts the MCP server of the app itself, over stdio. Copy this prompt and give it to your agent. It sets up the connection and checks it:",
  mcpPrompt:
    "Please connect yourself to the MCP server of the OKF Viewer desktop app on this computer. It runs over stdio and reads the bundle that was opened last in the app, also while the app is closed. It needs no key.\n\n- Command: {command}\n- Argument: {script}\n- Environment: {env}\n\nIf you are Claude Code, run:\n{claude}\n\nAny other agent adds this entry to the configuration of its MCP servers, in the form it uses:\n{json}\n\nThen call the tool list_bundles and tell me which bundle you can read.",
  copyPrompt: "Copy Prompt",
  copy: "Copy",
  close: "Close",
  startTitle: "Open a bundle",
  startText:
    "The OKF Viewer shows one bundle in the Open Knowledge Format: a folder of Markdown pages, or a zip file of one.",
  startDrop: "Drop a folder or a zip file here, or choose one.",
  chooseFolder: "Choose a folder",
  chooseZip: "Choose a zip file",
  dropHere: "Drop to open the bundle",
  notABundle: "{path} is neither a folder nor a zip file.",
  notStarted: "The viewer could not start.",
  stopped: "The viewer stopped with code {code}.",
};

export type Texts = typeof en;
