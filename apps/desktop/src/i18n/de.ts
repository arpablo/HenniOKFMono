import type { Texts } from "./en";

/** Die Texte der Desktop-Anwendung auf Deutsch. */
export const de: Texts = {
  file: "Ablage",
  view: "Darstellung",
  go: "Gehe zu",
  back: "Zurück",
  forward: "Vorwärts",
  openFolder: "Bundle-Ordner öffnen …",
  openZip: "Bundle-Zip-Datei öffnen …",
  closeBundle: "Bundle schließen",
  ruleBundle: "Regel-Bundle",
  noRuleBundle: "Keines geladen",
  rulesFolder: "Ordner mit Regel-Bundle wählen …",
  rulesZip: "Zip-Datei mit Regel-Bundle wählen …",
  removeRules: "Regel-Bundle entfernen",
  rulesLoaded: "Die Regeln dieses Bundles gelten für jedes Bundle, das du öffnest.",
  mcpMenu: "Agent verbinden (MCP) …",
  mcpTitle: "Einen Agenten verbinden",
  mcpText:
    "Ein Agent wie Claude Code oder Codex startet den MCP-Server der App selbst, über stdio. Kopiere diesen Prompt und gib ihn deinem Agenten. Er richtet die Verbindung ein und prüft sie:",
  mcpPrompt:
    "Bitte verbinde dich mit dem MCP-Server der Desktop-App OKF Viewer auf diesem Computer. Er läuft über stdio und liest das zuletzt in der App geöffnete Bundle, auch wenn die App geschlossen ist. Er braucht keinen Schlüssel.\n\n- Befehl: {command}\n- Argument: {script}\n- Umgebung: {env}\n\nWenn du Claude Code bist, führe aus:\n{claude}\n\nJeder andere Agent trägt diesen Eintrag in der Form, die er verwendet, in die Konfiguration seiner MCP-Server ein:\n{json}\n\nRufe danach das Werkzeug list_bundles auf und sag mir, welches Bundle du lesen kannst.",
  copyPrompt: "Prompt kopieren",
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
