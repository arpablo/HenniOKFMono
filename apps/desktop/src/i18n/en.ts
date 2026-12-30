/** The texts of the desktop application in English; `de.ts` has the same keys. */
export const en = {
  file: "File",
  view: "View",
  openFolder: "Open Bundle Folder…",
  openZip: "Open Bundle Zip File…",
  closeBundle: "Close Bundle",
  mcpMenu: "Connect an Agent (MCP)…",
  mcpTitle: "Connect an agent",
  mcpText:
    "An agent such as Claude Code or Codex starts the MCP server of the app itself, over stdio. It reads the bundle you opened last, also while the app is closed. Put this into the configuration of its MCP servers:",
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
