import type { Texts } from "./en";

/** Die Texte der Desktop-Anwendung auf Deutsch. */
export const de: Texts = {
  file: "Ablage",
  view: "Darstellung",
  openFolder: "Bundle-Ordner öffnen …",
  openZip: "Bundle-Zip-Datei öffnen …",
  closeBundle: "Bundle schließen",
  mcpMenu: "Agent verbinden (MCP) …",
  mcpTitle: "Einen Agenten verbinden",
  mcpText:
    "Ein Agent wie Claude Code oder Codex startet den MCP-Server der App selbst, über stdio. Er liest das zuletzt geöffnete Bundle, auch wenn die App geschlossen ist. Trage dies in die Konfiguration seiner MCP-Server ein:",
  copy: "Kopieren",
  close: "Schließen",
  startTitle: "Ein Bundle öffnen",
  startText:
    "Der OKF Viewer zeigt ein Bundle im Open Knowledge Format: einen Ordner mit Markdown-Seiten oder eine Zip-Datei davon.",
  startDrop: "Zieh einen Ordner oder eine Zip-Datei hierher oder wähle einen aus.",
  chooseFolder: "Ordner wählen",
  chooseZip: "Zip-Datei wählen",
  dropHere: "Loslassen, um das Bundle zu öffnen",
  notABundle: "{path} ist weder ein Ordner noch eine Zip-Datei.",
  notStarted: "Der Viewer konnte nicht starten.",
  stopped: "Der Viewer hat mit Code {code} aufgehört.",
};
