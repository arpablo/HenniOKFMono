import { okfDe } from "@okfmono/okf-react/labels-de";
import type { Texts } from "./en";

/** The texts of the application in German. */
export const de: Texts = {
  ...okfDe,
  app: {
    skip: "Zum Inhalt springen",
    menu: "Hauptmenü",
    home: "Start",
    search: "Suche",
    graph: "Graph",
    tags: "Tags",
    about: "Über dieses Bundle",
    language: "Sprache",
    languages: { en: "English", de: "Deutsch" },
    footer: "Zeigt ein Bundle im Open Knowledge Format",
    notFound: "Diese Seite gibt es im Bundle nicht.",
    toStart: "Zur Startseite",
  },
  setup: {
    title: "Kein Bundle eingerichtet",
    text: "Setze die Umgebungsvariable OKF_BUNDLE auf den Pfad des Bundles, ein Verzeichnis oder eine Zip-Datei, und starte die Anwendung neu.",
    unreadableTitle: "Das Bundle lässt sich nicht lesen",
    unreadableText:
      "Unter dem eingerichteten Pfad liegt kein lesbares Bundle. Die Seite „Über dieses Bundle“ nennt den Grund.",
  },
  searchPage: {
    title: "Suche",
    field: "Im Bundle suchen",
    submit: "Suchen",
    apply: "Filter anwenden",
    intro: "Jede Seite des Bundles, mit Titel, Beschreibung, Schlagwörtern und Text.",
  },
  graphPage: {
    title: "Graph",
    intro:
      "Die Seiten des Bundles und die Verweise zwischen ihnen, nach Typ gefärbt. Ein Klick auf eine Seite öffnet sie.",
    options: "Anzeigen",
    files: "Index- und Log-Dateien",
    orphans: "Seiten ohne Verweise",
    apply: "Anwenden",
  },
  aboutPage: {
    title: "Über dieses Bundle",
    bundle: "Bundle",
    okfVersion: "OKF-Version",
    pages: "Seiten",
    conformance: "Konformität",
    conformant: "Konform zu OKF {version}",
    notConformant: "Nicht konform: {n} Fehler",
    builtAt: "Gelesen am",
    source: "Quelle",
    findings: "Befunde",
  },
};
