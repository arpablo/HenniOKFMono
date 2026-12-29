import { okfDe } from "@okfmono/okf-react/labels-de";
import type { Texts } from "./en";

/** The texts of the application in German. */
export const de: Texts = {
  ...okfDe,
  feature: {
    label: "Im Fokus",
    mapLabel: "Im Fokus · Map aus {bundle}",
    open: "Bundle öffnen",
    settings: "Hero-Bundle oder Map",
    hint: "Das ausgewählte Bundle oder die ausgewählte Map erscheint für alle auf der Startseite. Eine neue Auswahl ersetzt die bisherige.",
    current: "Aktuell hervorgehoben",
    none: "Nichts hervorgehoben",
    selection: "Bundle oder Map auswählen",
    bundles: "Bundles",
    maps: "Maps",
    apply: "Für alle übernehmen",
    error:
      "Die Auswahl konnte nicht gespeichert werden. Prüfe, was gerade hervorgehoben ist, und versuche es erneut.",
  },
  personal: {
    feature: "Auf der Startseite hervorheben",
    unfeature: "Von der Startseite nehmen",
    error: "Änderung fehlgeschlagen. Bitte versuche es erneut.",
  },
  app: {
    title: "OKF Viewer",
    skip: "Zum Inhalt springen",
    menu: "Hauptmenü",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schließen",
    settings: "Einstellungen",
    home: "Start",
    explore: "Erkunden",
    graph: "Graph",
    tags: "Tags",
    types: "Typen",
    plugins: "Plugins",
    search: "Suche",
    about: "Über diesen Viewer",
    welcome: "Einführung",
    install: "Installieren",
    footerMenu: "Fußzeile",
    language: "Sprache der Oberfläche",
    languages: { en: "English", de: "Deutsch" },
    footer: "Zeigt Bundles im Open Knowledge Format",
    notFound: "Diese Seite gibt es in diesem Viewer nicht.",
    toStart: "Zur Startseite",
  },
  settingsPage: {
    title: "Einstellungen",
    label: "Admin",
    text: "Die Verwaltung dieser Instanz: wer sich anmelden darf, wie sie aussieht, woher die Bundles kommen und in welchem Zustand sie läuft.",
    usersArea: "Konten anlegen, Rollen vergeben, sperren; API-Schlüssel für ein LLM.",
    stylesArea: "Das Aussehen für alle wählen und anpassen: Farben, Schriften, die Kopfzeile.",
    statusArea: "Zustand der Einrichtung und die laufende Fassung.",
    sourcesArea: "Woher die Bundles kommen: Verzeichnisse, Zip-Dateien und Git-Repositories.",
    foldersArea:
      "Den Titel der Bibliothek setzen und die Bundles in Ordner und Unterordner sortieren, mit Titelbildern.",
    viewerArea:
      "Was Gäste ohne Anmeldung dürfen, und die Erweiterungen über reines OKF hinaus.",
    releasesArea: "Plugins aus den Skills der Bundles prüfen und freigeben.",
    visibilityArea: "Welche Bundles Gäste und angemeldete Konten sehen.",
    groups: {
      library: "Bibliothek",
      people: "Personen und Zugriff",
      appearance: "Aussehen",
      viewer: "Viewer",
      system: "System",
    },
    attention: {
      title: "Braucht Aufmerksamkeit",
      none: "Nichts braucht deine Aufmerksamkeit.",
      reading: "Das letzte Einlesen der Bibliothek ist fehlgeschlagen",
      library: "Fehler in der Bibliotheksdatei: {n}",
      source: "Die Quelle {name} konnte nicht gelesen werden",
      reviews: "Seiten mit fälliger Prüfung: {n}",
      reviewsOf: "{title} ({n})",
      backupFailed: "Die letzte Sicherung ist fehlgeschlagen",
      backupOverdue: "Die Sicherung ist überfällig",
      lastRead: "Quellen gelesen: {time}",
      lastBackup: "Letzte Sicherung: {time}",
      noBackup: "Noch keine Sicherung gemeldet",
      noSuccess: "Noch keine Sicherung gelungen",
    },
    semantic: {
      ready: "Semantische Suche: {model}, bereit, {pages} von {total} Seiten.",
      indexing: "Semantische Suche: {model}, rechnet, {pages} von {total} Seiten.",
      unavailable: "Semantische Suche: {model}, nicht verfügbar.",
    },
  },
  backupStatus: {
    title: "Sicherung",
    last: "Letzte Sicherung",
    result: "Ergebnis",
    succeeded: "Erfolgreich",
    failedAt: "Fehlgeschlagen am {time}",
    overdue: "Überfällig: fällig ist eine alle {n} Stunden",
    never: "Noch keine",
    none: "Noch keine Sicherung gemeldet",
    noneHint: "Der Sicherungsdienst und docker/backup.sh melden hier jeden Lauf",
  },
  semanticStatus: {
    title: "Semantische Suche (RAG)",
    text: "Findet Seiten nach ihrer Bedeutung, für Leser und für Agenten über MCP. Sie läuft auf diesem Server und schickt keine Seite an einen anderen Dienst.",
    state: "Zustand",
    states: {
      ready: "An, bereit",
      indexing: "An, berechnet noch die Vektoren",
      unavailable: "An, aber nicht verfügbar; gesucht wird nach Wörtern",
    },
    off: "Aus, gesucht wird nach Wörtern",
    offHint: "OKF_EMBEDDING_MODEL ist nicht gesetzt",
    library: "Bibliothek",
    libraryHint: "{package}, führt das Modell mit {runtime} aus",
    model: "Modell",
    pages: "Seiten mit Vektoren",
    pagesValue: "{pages} von {total}",
    pagesHint: "Gespeichert in SQLite: semantic/vectors.sqlite",
  },
  visits: {
    title: "Besuche",
    text: "Wie oft die Startseite und die Info-Seite geöffnet wurden, pro Tag in UTC. Gespeichert wird nur die Anzahl, nichts darüber, wer es war. Dieselbe Person zählt jedes Mal neu. Neu: davon die Browser, die zum ersten Mal kamen.",
    day: "Tag",
    home: "Startseite",
    welcome: "Info-Seite",
    guests: "Gäste",
    signedIn: "Angemeldet",
    views: "Geöffnet",
    first: "Neu",
    sum: "Letzte {n} Tage",
  },
  viewerSettings: {
    title: "Viewer-Konfiguration",
    count: "{n} von {total} an",
    help: "Hinweis zu {name}",
  },
  accessSettings: {
    title: "Gäste",
    text: "Jedes angemeldete Konto sieht alle Kommentare und darf für sich ein Layout wählen. Hier legst du fest, ob das auch Gäste dürfen, die nicht angemeldet sind. Kommentare schreiben und die Layouts ändern bleibt, wie es ist.",
    names: { readComments: "Kommentare lesen", chooseStyle: "Layout wählen" },
    texts: {
      readComments:
        "Die Sprechblasen, die Fäden einer Seite und die Liste aller Kommentare sehen, ohne zu schreiben.",
      chooseStyle: "Eines der Layouts für diesen Browser wählen, statt des Layouts für alle.",
    },
  },
  visibilitySettings: {
    title: "Sichtbarkeit der Bundles",
    text: "Hier legst du fest, welche Bundles Gäste und angemeldete Konten sehen. Benutzer und Agenten sehen dasselbe. Als Admin siehst du immer alle Bundles. Ein Bundle, das jemand nicht sehen darf, fehlt für ihn überall: auf der Startseite, in den Ordnern, der Suche, den Tags, dem Graphen, den Kommentaren, bei MCP und den Plugins.",
    levels: { everyone: "Alle", "signed-in": "Angemeldete Konten", admin: "Nur Admins" },
    levelTexts: {
      everyone: "Gäste, Benutzer, Agenten und Admins.",
      "signed-in": "Benutzer, Agenten und Admins, keine Gäste.",
      admin: "nur Admins.",
    },
    newOpen:
      "Ein neues Bundle sehen alle, bis du es hier verbirgst. Eines aus einem Webdienst sehen nur Admins, bis du es hier freigibst.",
    newStrict:
      "Diese Installation ist streng eingestellt (OKF_VISIBILITY_STRICT): Ein neues Bundle sehen zunächst nur Admins, bis du es hier freigibst.",
    levelLabel: "Wer {name} sieht",
    count: "{released} von {total} Bundles sind freigegeben.",
    save: "Speichern",
    saved: "Gespeichert. Die Bundles sind so sichtbar wie unten eingestellt.",
    error: "Das ließ sich nicht speichern. Nichts wurde geändert.",
    none: "Die Bibliothek enthält noch kein Bundle.",
  },
  displaySettings: {
    title: "Text",
    text: "Wie der Text einer Seite aussieht. Eine Änderung gilt sofort und für alle.",
    save: "Speichern",
    iconHeight: {
      name: "Icons in der Zeile bis",
      unit: "Pixel Höhe",
      help: [
        "Markdown sagt nur, wo ein Bild steht, nicht ob es ein Icon oder ein Foto ist. Deshalb richtet sich der Viewer nach der Höhe. Ein Bild bis zu dieser Höhe, das in einem Satz oder in einer Tabellenzelle steht, bleibt in der Zeile und wird höchstens so hoch wie sie. Ein höheres bekommt eine eigene Zeile.",
        "Ein niedriger Wert reißt Sätze mit Icons auseinander, bei 0 bekommt jedes Bild eine eigene Zeile. Ein hoher Wert verkleinert auch Fotos auf Zeilenhöhe, wenn sie ohne Leerzeile direkt unter einem Text stehen. Ein Klick zeigt diese weiterhin groß.",
        "Ein Bild, das allein in seinem Absatz steht, ist nie betroffen. Voreingestellt sind 64.",
      ],
    },
  },
  extensionSettings: {
    title: "Erweiterungen",
    text: "Was dieser Viewer über reines OKF hinaus kann. Solange eine Erweiterung aus ist, sind ihre Seiten gewöhnliche Konzepte, und keiner ihrer Befunde wird gemeldet. Nach einer Änderung liest der Viewer die Bundles neu.",
    reads: "Liest",
    names: {
      maps: "Maps",
      skills: "Skills und Plugins",
      hazards: "Gefahrenhinweise",
      embeds: "Einbettungen",
      scp: "Structured Concept Profile",
      ratings: "Bewertungen",
      related: "Verwandte Seiten",
      "svg-images": "Bilder in SVG-Dateien",
      reader: "Reader für Maps",
      ebook: "Maps als eBook",
      "bundle-layout": "Bundles dürfen ihr Layout mitbringen",
      "page-turn": "Blätter-Effekte",
    },
    texts: {
      maps: "Eine Seite vom Typ OKF-Map gibt den Seiten ihres Bundles eine andere Ordnung als die Ordner. Der Viewer bietet sie als Inhaltsverzeichnis an.",
      skills:
        "Seiten der Typen OKF-Skill und OKF-Plugin enthalten Anweisungen für einen Agenten. Der Viewer bietet sie als Plugins für Claude Code und Codex an und als Skills über MCP.",
      hazards:
        "Eine Seite vom Typ OKF-Hazard ist ein Sicherheitshinweis. Der Viewer zeigt ihn als Box mit Signalwort, auf seiner eigenen Seite und auf jeder Seite, zu der er gehört. Blöcke der Sprache warning im Text werden ebenfalls zu solchen Boxen.",
      embeds:
        "Ein Link mit dem Titel embed, der allein in seinem Absatz steht, holt den Text des Konzepts herein, zu dem er führt. Der Viewer zeigt diesen Text an seiner Stelle, einen Gefahrenhinweis als seine Box. Jeder andere Leser zeigt den Link.",
      scp: "Konzept-ids, Revisionen, Sprachen und Relationen zwischen Konzepten. Der Viewer zeigt Kopien, Übersetzungen und neuere Revisionen einer Seite.",
      ratings:
        "Fünf Sterne unter jeder Seite, mit dem Durchschnitt für alle, und die Liste Favoriten des angemeldeten Kontos. Solange das aus ist, bleiben die bisherigen Bewertungen gespeichert.",
      related:
        "Bis zu drei Seiten desselben Bundles mit ähnlicher Bedeutung, unter dem Text einer Seite und für Agenten über MCP. Sie brauchen die semantische Suche, die die Einstellung OKF_EMBEDDING_MODEL einschaltet.",
      "svg-images":
        "Eine SVG-Datei kann ein Foto enthalten, über dem Linien und Nummern liegen. Damit erscheint das Foto auch, wenn jemand die Datei einzeln öffnet. Auf den Seiten eines Bundles ist es immer zu sehen. Ausschalten ist strenger und sinnvoll, wenn Bundles von Unbekannten kommen: Die Datei öffnet sich unter der Adresse dieses Viewers, ein Bild darin könnte also wie eine seiner Seiten wirken. Skripte und fremde Server bleiben in beiden Fällen gesperrt.",
      reader:
        "Zeigt eine ganze Map als einen Text, dessen Concepts sich an Ort und Stelle auf- und zuklappen lassen, zu öffnen über „Im Reader lesen“. Er braucht die Erweiterung Maps.",
      ebook:
        "Zeigt oben im Reader die Schaltfläche „Als eBook laden“. Sie macht aus der ganzen Map eine EPUB-Datei mit Bildern und Gefahrenhinweisen. Hinein kommt nur, was der Leser sehen darf. Ein geladenes Buch bleibt bei dem, der es hat, auch wenn ein Bundle später verborgen wird. Die Funktion braucht den Reader für Maps.",
      "bundle-layout":
        "Ein Bundle kann mit dem Schlüssel x-okf-viewer-layout in seiner obersten index.md das Layout nennen, in dem es erscheinen soll. Es gilt dann vor dem Layout seines Ordners und vor dem, das ein Besucher gewählt hat. Ein Bundle nennt nur eines der Layouts dieses Viewers und bringt selbst keines mit. Eines, das der Viewer nicht hat, wird übergangen. Solange das aus ist, wird jeder solche Schlüssel übergangen.",
      "page-turn":
        "„Zurück“ und „Weiter“ blättern die Seite um wie in einem Buch, und im Reader für Maps faltet sich ein Concept beim Öffnen auf. Solange das aus ist, wechselt beides sofort. Bei Besuchern, deren System weniger Bewegung verlangt, ist das immer so.",
    },
  },
  setup: {
    title: "Keine Bibliothek konfiguriert",
    text: "Setze die Umgebungsvariable OKF_LIBRARY auf den Pfad der Bibliotheksdatei, einer JSON-Datei, die die Quellen der Bundles nennt, oder OKF_BUNDLE auf den Pfad eines Bundles, und starte die Anwendung neu.",
    emptyTitle: "Noch keine Bundles",
    emptyText:
      "Die Bibliotheksdatei nennt keine Quelle mit einem lesbaren Bundle. Die Seite „Über diesen Viewer“ nennt den Grund.",
  },
  libraryHome: {
    library: "Bibliothek",
    pages: "Seiten",
  },
  home: {
    all: "Alle Bundles",
    folders: "Ordner",
    bundles: "Bundles",
    intro: "{n} Bundles im Open Knowledge Format.",
    introOne: "Ein Bundle im Open Knowledge Format.",
  },
  tiles: {
    folder: "Ordner",
    bundle: "Bundle",
    oneFolder: "1 Ordner",
    folders: "{n} Ordner",
    oneBundle: "1 Bundle",
    bundles: "{n} Bundles",
    empty: "Leer",
    onePage: "1 Seite",
    pages: "{n} Seiten",
    more: "{names} und {n} weitere",
  },
  folderPage: {
    way: "Weg zu diesem Ordner",
    subfolders: "Ordner",
    bundles: "Bundles",
    empty: "Dieser Ordner enthält noch kein Bundle.",
    search: "In diesem Ordner suchen",
    tags: "Tags in diesem Ordner",
    types: "Typen in diesem Ordner",
  },
  bundleNav: {
    graph: "Graph des Bundles",
    tags: "Tags des Bundles",
    types: "Typen des Bundles",
    graphShort: "Graph",
    tagsShort: "Tags",
    typesShort: "Typen",
    findings: "Befunde des Bundles",
    findingsShort: "Befunde",
    plugins: "Plugins des Bundles",
    pluginsShort: "Plugins",
    hazards: "Gefahrenhinweise des Bundles",
    hazardsShort: "Gefahren",
  },
  bundleHome: {
    place: "Wo das Bundle liegt",
    chapters: "Alle Kapitel",
    words: {
      page: "Seite",
      pages: "Seiten",
      concept: "Konzept",
      concepts: "Konzepte",
      map: "Map",
      maps: "Maps",
    },
    alsoIn: "Auch in",
    contentsTitle: "Inhalt",
    read: "Lesen beginnen",
    search: "In diesem Bundle suchen",
    searchButton: "Suchen",
    contentsText: "Alle Seiten in der Reihenfolge ihrer Ordner.",
    open: "Öffnen",
    moreSections: "und {n} weitere Kapitel",
    mapsTitle: "Maps",
    map: "Map",
    mapText: "Die Seiten in der Reihenfolge dieser Map.",
    openMap: "Der Map folgen",
    explore: "Erkunden",
    graphText: "Wie die Seiten verlinkt sind",
    oneTag: "1 Tag",
    tags: "{n} Tags",
    oneType: "1 Typ",
    types: "{n} Typen",
    oneFinding: "1 Befund",
    findings: "{n} Befunde",
    oneHazard: "1 Gefahrenhinweis",
    hazards: "{n} Gefahrenhinweise",
    onePlugin: "1 Plugin",
    plugins: "{n} Plugins",
    aside: "Zu diesem Bundle",
    conformant: "Konform mit OKF 0.3",
    noFindings: "Keine Befunde",
    pluginsTitle: "Plugins",
    pluginsText: "Skills dieses Bundles als Plugins für Claude Code und Codex.",
    allPlugins: "Plugins installieren",
    comments: "Kommentare",
    noComments: "Keine offenen Kommentare.",
    openComments: "Offene Kommentare: {n}",
    allComments: "Alle Kommentare zu diesem Bundle",
    empty: "Dieses Bundle enthält keine Seiten.",
  },

  ebook: {
    download: "Als eBook laden",
    hint: "EPUB-Datei, für Apple Bücher, die meisten E-Reader und „Send to Kindle“",
    contents: "Inhalt",
    state: "Stand: {date}. Dieses Buch ändert sich nicht mit der Map.",
    current: "Aktuelle Map öffnen",
  },

  reader: {
    open: "Im Reader lesen",
    pages: "Seite für Seite",
    label: "Map im Reader",
    hint: "Klappe ein Concept auf, um es hier zu lesen.",
    expandAll: "Alle aufklappen",
    collapseAll: "Alle zuklappen",
    loading: "Wird geladen …",
    failed: "Der Text konnte nicht geladen werden.",
    retry: "Noch einmal versuchen",
  },

  choice: {
    bundle: "Bundle",
    all: "Alle Bundles",
    show: "Zeigen",
    inBundle: "Im Bundle {name}.",
    inFolder: "Im Ordner {name} und seinen Unterordnern.",
  },
  conceptPage: {
    title: "Konzept",
    intro: "Diese Seiten tragen die Konzept-ID {id}, die höchste Revision zuerst.",
    choose: "Mehrere Seiten tragen sie in derselben Revision; wähle eine.",
    revision: "Revision {n}",
    noLang: "ohne Sprache",
  },
  typePage: {
    allBundles: "Konzepte dieses Typs in allen Bundles zeigen",
  },
  searchPage: {
    title: "Suche",
    field: "Alle Bundles durchsuchen",
    placeholder: "Suche…",
    submit: "Suchen",
    apply: "Filter anwenden",
    intro: "Jede Seite jedes Bundles, mit Titel, Beschreibung, Tags und Text.",
    anyWord:
      "Wenige Seiten enthalten jedes Wort. Danach folgen Seiten, die einige der Wörter enthalten.",
    corrected: "Keine Seite enthält „{from}“. Gesucht wurde nach „{to}“.",
    close:
      "Wenige Seiten enthalten jedes Wort. Danach folgen Seiten, die einige der Wörter enthalten oder inhaltlich nahe liegen.",
    closeOnly: "Hier enthält keine Seite diese Wörter. Diese Seiten liegen inhaltlich nahe.",
  },
  graphPage: {
    title: "Graph",
    intro:
      "Die Seiten des Bundles und die Links zwischen ihnen, nach Typ gefärbt. Ein Klick auf eine Seite öffnet sie.",
    options: "Zeigen",
    index: "Index-Dateien",
    log: "Log",
    orphans: "Seiten ohne Links",
    apply: "Anwenden",
  },
  welcome: {
    title: "Willkommen",
    description:
      "Was der OKF Viewer mit Wissen im Open Knowledge Format macht, für Menschen und für KI-Agenten.",
    roof: "Willkommen beim",
    line1: "Lesen.",
    line2: "Finden.",
    line3: "Vertrauen.",
    intro:
      "Der {name} macht aus Ordnern mit Markdown-Seiten im Open Knowledge Format eine Website, die man gern liest. Auf jeder Seite steht, wer sie geschrieben und wer sie geprüft hat, für Menschen im Browser und für KI-Agenten über MCP.",
    newsTag: "OKF v0.3",
    news: "Jede Regel für Leser des Open Knowledge Format",
    toConnect: "KI verbinden",
    meta: "Lesen ohne Konto|Englisch und Deutsch",
    facts: {
      roles: "Rollen",
      languages: "Sprachen der Oberfläche",
      changes: "Änderungen an deinen Bundles",
    },
    demo: {
      window: "fina-s1 / Entkalken",
      type: "Procedure",
      title: "Die Maschine entkalken",
      says: "Die Front Matter sagt",
      shows: "Der Viewer zeigt",
      legend: "Vertrauensstufe des Beispiels",
      hint: "Probier's aus: wähl eine Stufe. Nur ein Beispiel, gespeichert wird nichts.",
      tiers: {
        "human-reviewed": {
          badge: "Von Menschen geprüft",
          yaml: "generated:\n  by: claude-code/2.1\n  at: 2026-12-07T09:00:00Z\nverified:\n  - by: human:lena\n    at: 2026-12-08T09:00:00Z",
          verdict: "Ein Mensch hat die Seite nach ihrer letzten Änderung geprüft.",
        },
        "machine-confirmed": {
          badge: "Maschinell bestätigt",
          yaml: "generated:\n  by: claude-code/2.1\n  at: 2026-12-07T09:00:00Z\nverified:\n  - by: process:link-check\n    at: 2026-12-08T09:00:00Z",
          verdict:
            "Eine automatische Prüfung hat sie nach der letzten Änderung bestätigt, kein Mensch.",
        },
        unverified: {
          badge: "Ungeprüft",
          yaml: "generated:\n  by: claude-code/2.1\n  at: 2026-12-07T09:00:00Z\nverified:\n  - by: human:lena\n    at: 2026-12-06T09:00:00Z",
          verdict:
            "Seit der Änderung hat niemand geprüft: die Prüfung ist älter als die Änderung.",
        },
      },
    },
    toApp: "Bibliothek öffnen",
    tour: "Rundgang",
    toInstall: "Installieren",
    band: "OKF-Bundles|Vertrauensstufen|Herkunft|Volltextsuche|Ordner|Git-Quellen|Tag-Wolke|Graph|Maps|eBooks|Obsidian|CSV|Kommentare|MCP|Passkeys|Layouts",
    rolesTitle: "Wo fängst du an?",
    rolesText: "Wähl, was zu dir passt. Du siehst, was du tun kannst und wo es losgeht.",
    rolesLegend: "Ich bin",
    rolesGuide: "Hier geht's los",
    roles: {
      reader: {
        name: "Leser",
        title: "Du willst lesen und Dinge finden",
        tasks:
          "Öffne ein Bundle und lies es wie eine Website, ganz ohne Konto|Durchsuch alle Bundles auf einmal und filter nach Typ, Status und Vertrauen|Sieh auf jeder Seite, wer sie geschrieben und wer sie geprüft hat, und kommentiere, wo etwas nicht stimmt",
      },
      admin: {
        name: "Admin",
        title: "Du betreibst die Instanz für alle",
        tasks:
          "Trag die Quellen ein: Git-Repositorys, Webdienste, Verzeichnisse und Zip-Dateien|Sortier die Bundles in Ordner und leg die Konten an|Wähl das Aussehen für alle und behalt den Status im Blick",
      },
      agent: {
        name: "KI-Agent",
        title: "Du liest im Auftrag von jemandem",
        tasks:
          "Verbinde dich mit dem MCP-Endpunkt und dem API-Schlüssel deines Kontos|Such, lies eine Seite mit ihrer Vertrauensstufe und folge ihren Verweisen|Hinterlass einen Kommentar, wo etwas nicht stimmt, immer unter deinem eigenen Namen",
      },
    },
    chaptersTitle: "Acht Gründe, reinzuschauen",
    chaptersText: "Scroll weiter. Jeder braucht nur ein paar Zeilen.",
    where: "Wo",
    chapters: {
      read: {
        roof: "Lesen",
        title: "Markdown rein, Website raus",
        text: "Zeig dem Viewer einen Ordner mit Markdown-Seiten im Open Knowledge Format, und du bekommst eine Website: links der Inhalt, in der Mitte die Seite, am Ende der Weg zur vorigen und zur nächsten Seite. Der Titel bleibt beim Scrollen im Blick. Die Seitendetails sagen, woher die Seite kommt und welche Seiten auf sie verweisen.",
        where: "Startseite|Bundles|Jede Seite",
      },
      maps: {
        roof: "Maps",
        title: "Ein Bundle, viele Wege",
        text: "Eine Map ist ein Weg durch ein Bundle, etwa für den ersten Tag mit einer neuen Maschine. Folge ihr Seite für Seite, oder öffne den Reader: Er macht aus der ganzen Map einen Text, dessen Seiten sich an Ort und Stelle auf- und zuklappen lassen. Und zum Mitnehmen lädst du die ganze Map als eBook, für Apple Bücher, deinen E-Reader oder Kindle. Ein Admin kann eine Map oben auf die Startseite setzen.",
        where: "Startseite eines Bundles|Unter dem Titel|Reader|Startseite",
      },
      trust: {
        roof: "Vertrauen",
        title: "Wer hat diese Seite geprüft?",
        text: "Eine Seite in OKF kann sagen, wer sie geschrieben und wer sie geprüft hat. Der Viewer macht daraus ein Abzeichen unter dem Titel: von Menschen geprüft, maschinell bestätigt oder ungeprüft. Es zählt nur eine Prüfung nach der letzten Änderung. Der Viewer versteckt deswegen nie eine Seite; er sorgt nur dafür, dass du es siehst.",
        where: "Unter jedem Titel|Seitendetails|Suchfilter",
      },
      find: {
        roof: "Finden",
        title: "Nichts bleibt verschollen",
        text: "Eine Suche über alle Bundles, in Titel, Beschreibung, Tags und Text, eingegrenzt nach Typ, Status, Vertrauen und Prüftermin. Die Tag-Wolke zeigt, worum es in einer Sammlung geht, und der Graph, wie ihre Seiten zusammenhängen.",
        where: "Suche|Tags|Typen|Graph",
      },
      sources: {
        roof: "Quellen",
        title: "Direkt aus Git",
        text: "Bundles kommen aus einem Git-Repository, auch einem privaten, von einem Webdienst, aus einem Verzeichnis oder einer Zip-Datei. Der Viewer schaut jede Minute nach Änderungen und hält seinen Index von selbst aktuell. Der Token eines privaten Repositorys kommt nie in den Browser.",
        where: "Einstellungen|Quellen|Ordner",
      },
      converters: {
        roof: "Obsidian und CSV",
        title: "Bring mit, was du schon hast",
        text: "Deine Notizen liegen in Obsidian, deine Liste in einer Tabelle? Zwei Konverter machen aus einem Vault oder einer CSV-Datei ein Bundle: Jede Notiz und jede Zeile wird eine Seite. Sie laufen neben dem Viewer und geben Änderungen weiter, oder sie schreiben das Bundle in ein Git-Repository. Deine Notizen bleiben, wie sie sind.",
        where: "Einstellungen|Quellen",
      },
      agents: {
        roof: "Agenten",
        title: "Eine Bibliothek für Menschen und Agenten",
        text: "KI-Agenten lesen dieselben Seiten über das Model Context Protocol, mit derselben Suche und denselben Vertrauensstufen. Findet ein Agent einen Fehler, hinterlässt er einen Kommentar wie ein Mensch, und sein Name steht daneben. Eine Seite ändert er nie.",
        where: "MCP|agents.md|llms.txt",
      },
      layout: {
        roof: "Layout",
        title: "Mach es zu deinem",
        text: "Der Viewer bringt diese Layouts mit: {looks}. Jedes hat eigene Farben, Schriften und Bilder. Ein Ordner oder ein Bundle kann ein eigenes Layout haben: Rezepte sehen aus wie ein Kochbuch, Handbücher bleiben schlicht. Soll es anders sein? Der Editor baut dein eigenes aus Farben, Schriften, Ecken, Abzeichen, Knöpfen und dem Namen im Kopf.",
        where: "Einstellungen|Layout|Ordner",
      },
    },
    allTitle: "Alles, was er kann",
    allText: "Die ganze Liste, für alle, die es vorher genau wissen wollen.",
    groups: {
      reading: {
        title: "Lesen",
        items:
          "Bundles als Website: Inhalt, Pfad zur Seite, Zurück und Weiter|Fester Seitenkopf: Titel, Vertrauensabzeichen und Werkzeuge bleiben beim Scrollen im Blick oder klappen auf eine Zeile ein|Ordner: bis zu drei Ebenen, jeder mit Titelbild und Beschreibung|Im Fokus: ein Bundle oder eine Map oben auf der Startseite|Seitendetails: Quellen, Herkunft, Front Matter und die Seiten, die hierher verweisen, beim Blättern unverändert|Verwandte Seiten: bis zu drei Seiten mit ähnlichem Inhalt unter dem Text, wenn die Suche nach Bedeutung eingeschaltet ist|Große Bilder: ein Klick öffnet sie|Auf dem Handy: Inhalt und Angaben schieben sich von der Seite herein|Zwei Sprachen: die Oberfläche auf Deutsch und Englisch",
      },
      finding: {
        title: "Finden",
        items:
          "Volltextsuche: alle Bundles, ein Ordner oder ein Bundle|Vorschläge: Seitentitel schon beim Tippen|Tippfehler: die Suche nimmt das nächstliegende Wort|Suche nach Bedeutung: findet Seiten auch in anderen Worten oder einer anderen Sprache, mit einem lokalen Modell, wenn der Betreiber sie einschaltet|Filter: Typ, Status, Vertrauen und Prüftermin|Tags und Typen: zwei Wolken zeigen, worum es in einer Bibliothek geht|Graph: ein ganzes Bundle oder eine Seite mit ihren Nachbarn, direkt neben dem Inhalt",
      },
      trust: {
        title: "Vertrauen",
        items:
          "Vertrauensabzeichen: von Menschen geprüft, maschinell bestätigt oder ungeprüft|Lebenszyklus: Entwurf, veraltet mit Nachfolger, Prüfung fällig|Befunde: was in einem Bundle nicht OKF 0.3 folgt, Datei für Datei",
      },
      together: {
        title: "Zusammenarbeiten",
        items:
          "Kommentare: zu einem Absatz, Listenpunkt, einer Tabelle, einem Bild oder der ganzen Seite|Gespräche: Antworten direkt an der Stelle, erledigt heißt archiviert, nie gelöscht|Bewertungen: ein bis fünf Sterne je Seite|Favoriten: die Seiten, die du am besten bewertet hast|Konten: die Rollen Benutzer, Admin und Agent, mit Passwort oder Passkey",
      },
      extensions: {
        title: "Erweiterungen",
        note: "Der Admin schaltet jede einzeln ein oder aus.",
        items:
          "Maps: eigene Lesewege durch ein Bundle|Reader für Maps: eine ganze Map als ein Text, dessen Seiten an Ort und Stelle auf- und zuklappen|eBooks: eine ganze Map als EPUB-Datei zum Mitnehmen, mit Titelbild, Inhalt, Bildern und Gefahrenhinweisen|Skills und Plugins: Skills aus einem Bundle für Claude Code und Codex, sobald ein Admin sie freigegeben hat|Gefahrenhinweise: Warnungen als Box auf jeder Seite, zu der sie gehören, und bei jedem Text, der anderswo gezeigt wird|Einbettungen: ein Text, einmal geschrieben und auf mehreren Seiten gezeigt|Konzepte mit Kennung: Kopien, Übersetzungen und neuere Fassungen einer Seite",
      },
      agents: {
        title: "KI-Agenten",
        items:
          "MCP-Server: suchen, Seiten lesen und ihre Bilder ansehen, Maps folgen, Änderungen und Befunde auflisten|Skills über MCP: die Skills der freigegebenen Plugins, ohne eines zu installieren|Kommentare von Agenten: zu einer Seite oder einem Abschnitt, unter eigenem Namen|API-Schlüssel: je Agent, jederzeit widerrufbar|Maschinenlesbar: llms.txt, agents.md, connect.md, install.md und OpenAPI|Ohne Schlüssel: lesen wie ein Gast, wenn der Betreiber es erlaubt",
      },
      library: {
        title: "Eine Bibliothek betreiben",
        items:
          "Quellen: Git-Repositorys, auch private, Webdienste, Verzeichnisse und Zip-Dateien|Obsidian und CSV: zwei Konverter machen aus einem Vault oder einer Tabelle ein Bundle|Eigene Konverter: ein Baukasten, eine Anleitung und eine Prüfung für andere Formate|Immer aktuell: schaut jede Minute nach Änderungen, oder sofort über Jetzt lesen oder einen Webhook|Sichtbarkeit: ein Bundle für alle, für Konten oder nur für Admins|Gäste: dürfen Kommentare lesen oder ein Layout wählen, wenn du es erlaubst|Schalter: Erweiterungen, Bewertungen, verwandte Seiten und mehr auf einer Seite|Registrierung: mit bestätigter E-Mail, Freigabe und Captcha, wenn du sie einschaltest|Status: Quellen, Suche, Einstellungen und Version auf einer Seite|Besuche: wie oft die Startseite pro Tag geöffnet wurde, ohne Namen gezählt",
      },
      look: {
        title: "Aussehen und Betrieb",
        items:
          "Layouts zur Wahl: {looks}|Editor: eigene Farben, Schriften, Ecken, Abzeichen, Knöpfe und Sicherheitshinweise|Eigene Wahl: wer ein Konto hat, wählt ein Layout für sich|Je Ordner und Bundle: ein eigenes Layout, etwa ein Kochbuch für Rezepte|Layouts im Code: ein Ordner mit Farben, Regeln und Bildern, dazu eine Anleitung für Entwickler|Läuft überall: auf deinem Rechner mit Node.js oder auf einem Server mit Docker|Tägliche Sicherung: mit allen Einstellungen, Teil der Docker-Einrichtung für einen Server",
      },
    },
    connect: {
      title: "Verbinde deine KI mit dieser Bibliothek",
      text: "Gib diesen Satz deiner KI, etwa Claude Code oder Codex. Sie richtet den MCP-Server dieses Viewers ein, lädt die Skills und liest die Bundles hier danach selbst.",
      prompt:
        "Lies {address} und verbinde dich mit diesem OKF Viewer: Richte den MCP-Server ein und lade die Skills. Frag mich, bevor du etwas änderst.",
      checkPrompt:
        "Lies {address} und mach bei Schritt 6 weiter: Lade die Skills des OKF Viewers, prüfe die Verbindung und sag mir, was du dort lesen kannst.",
      label: "Satz für deine KI",
      copy: "Kopieren",
      copied: "Kopiert.",
      manual: "Das Kopieren ging nicht. Der Text ist markiert, kopiere ihn mit der Tastatur.",
      steps:
        "Sie fragt: nur lesen oder auch kommentieren, und für welche Projekte|Sie verbindet sich: richtet den MCP-Server ein, danach startest du die Sitzung einmal neu|Sie beweist es: lädt die Skills, öffnet eine Seite und sagt dir, was sie lesen kann",
      guide: "Anleitung zum Verbinden lesen",
    },
    install: {
      title: "Lass dir den Viewer von deiner KI installieren",
      text: "Gib diesen Satz einer KI mit Zugriff auf deinen Rechner, etwa Claude Code oder Codex. Sie prüft, was noch fehlt, fragt dich nach den gewünschten Features und richtet dir einen eigenen Viewer ein.",
      prompt:
        "Lies {address} und installiere den OKF Viewer auf meinem Rechner. Frag mich vorher, welche Features ich haben möchte.",
      label: "Satz für deine KI",
      copy: "Kopieren",
      copied: "Kopiert.",
      manual: "Das Kopieren ging nicht. Der Text ist markiert, kopiere ihn mit der Tastatur.",
      steps:
        "Sie prüft: Node.js 22, Git, freien Speicherplatz und den Port|Sie fragt in einfachen Worten: was du zeigen willst, wer den Viewer auf welchen Geräten nutzt, welche Extras und welches Layout|Sie installiert: schreibt die Einstellungen nach deinen Antworten, startet den Viewer, testet ihn und sagt dir, wie du den ersten Admin anlegst",
      guide: "Anleitung lesen",
    },
    endTitle: "Genug darüber gelesen.",
    endText:
      "Öffne ein Bundle und sieh dich um. Was die Bibliothek enthält und was darin nicht OKF folgt, steht auf der Seite über diesen Viewer.",
    about: "Über diesen Viewer",
  },
  pluginPage: {
    live: "Zugriff auf aktuelle Inhalte",
    required: "MCP erforderlich",
    optional: "MCP optional",
    invalid:
      "Live-Zugriff nicht verfügbar. Prüfe die Angabe im Skill und die HTTPS-Einstellungen.",
    transfer:
      "Die Installation gewährt keinen Zugriff. Hinterlege einen Agentenschlüssel separat im Client. Mit deiner Zustimmung sendet search Suchbegriffe und read_page den Bundle-Namen und die Seitenroute an diesen Viewer.",
    missing:
      "Offline oder nach Widerruf fehlen aktuelle Seiten und spätere Änderungen. Brich erforderliche Live-Prüfungen ab. Bei optionalem Zugriff kannst du die mitgelieferte Version nutzen. Zitiere Version und Dateipfad getrennt von URI und Datum der aktuellen Seite.",

    share: "Plugin-Seite teilen",
    copy: "Link kopieren",
    copied: "Link kopiert.",
    manual: "Kopiere den markierten Link von Hand.",
    source: "Quelle",
    contents: "Skills und Dateien",
    files: "Dateien im Plugin-ZIP",
    partial: "Vorschau gekürzt. Im ZIP steht der vollständige Text.",
    installation: "Installation",
    client: "Client auswählen",
    other: "Anderer Client",
    unsupported:
      "Prüfe, ob dein Client dieses Format unterstützt. Du kannst die Dateien manuell herunterladen und prüfen. Das Öffnen dieser Seite installiert nichts.",
    download: "Herunterladen und prüfen",
    single: "Marketplace nur mit diesem Plugin",
    verify:
      "Prüfe vor dem Entpacken die Bytezahl und SHA-256 unten. Brich bei unerwarteten Pfaden oder Verknüpfungen ab. Verwende pro Version einen neuen Ordner und behalte den vorherigen.",
    register: "Ordner registrieren",
    directory:
      "Öffne in Bash den entpackten Ordner mit .agents und .claude-plugin. Die Registrierung allein installiert das Plugin noch nicht.",
    install: "Installieren und prüfen",
    check:
      "Vergleiche die Version in der Liste. Starte eine neue Sitzung und prüfe die oben genannten Skills.",
    updates: "Aktualisieren oder Version wiederherstellen",
    restore:
      "Prüfe zuerst den neuen Ordner. Entferne für den Wechsel nur diese Installation und ihre Registrierung. Wiederhole die Schritte oben im neuen Ordner. Für die Rückkehr verwende den aufbewahrten Ordner.",
    online: "Alternative für den gesamten Marketplace über HTTPS",
    trial:
      "Dieser Weg wurde auf einem öffentlichen Server noch nicht geprüft. Er folgt der aktuellen Freigabe. Verwende für genau diese Version das ZIP.",
    archives: "Downloads und Prüfsummen",
    plugin: "Nur Plugin-Dateien",
    whole: "Gesamter Marketplace mit allen Plugins, auch außerhalb dieser Ansicht",
    agents: "Für Agenten",
  },
  releases: {
    title: "Plugin-Freigaben",
    notice:
      "Die Freigabe veröffentlicht die hier angezeigten Dateien, als Plugin und als Skills über MCP. Prüfe zuvor jeden Skill und seine Referenzen.",
    pending: "Zur Prüfung",
    current: "Freigabestatus",
    skills: "Skills",
    publicPage: "Die Seite Plugins, wie Leser sie sehen",
    saved: "Änderung gespeichert.",
    failed:
      "Speichern fehlgeschlagen. Prüfe die aktuelle Version, die Adresse und die Archivgröße.",
    inspect: "Dateien und Prüfsummen prüfen",
    hints: {
      "missing-description":
        "Dieser Skill hat keine Beschreibung. Ein Agent sieht dann nur den Titel und erkennt vielleicht nicht, wann er ihn braucht. Du kannst ihn trotzdem freigeben.",
      "long-description":
        "Die Beschreibung dieses Skills hat mehr als 1024 Zeichen. Ein Agent bekommt nur den Anfang. Du kannst ihn trotzdem freigeben.",
    },
    approve: "Freigeben und veröffentlichen",
    published: "Veröffentlicht",
    deprecated: "Veraltet. Nachfolger",
    withdrawn: "Zurückgezogen",
    renamed: "Ersetzt durch",
    rollback: "Version aktivieren",
    block: "Eine Version sperren",
    blockWarning:
      "Die Dateien dieser Version werden gelöscht, und ihre Adresse antwortet mit 404. Das lässt sich nicht rückgängig machen. Das Plugin und seine anderen Versionen bleiben.",
    successor: "Nachfolger",
    deprecate: "Als veraltet markieren",
    rename: "ID stilllegen und Clients zum Nachfolger leiten",
    withdraw: "Alle Versionen zurückziehen",
    warning:
      "Alle Downloadlinks verlieren ihre Gültigkeit. Diese ID kann nicht erneut verwendet werden.",
    force: "Claude Code beim Aktualisieren zur Entfernung zurückgezogener Plugins auffordern",
    save: "Regel zur Entfernung speichern",
    publicIntro: "Hier findest du die freigegebenen Skills und Referenzen dieses Marketplace.",
    empty:
      "Noch ist kein Plugin freigegeben. Die Administration gibt Plugins unter Einstellungen, Erweiterungen, Plugin-Freigaben frei.",
  },
  plugins: {
    title: "Plugins",
    agent: "Für deinen Agenten",
    agentText:
      "Gib deinem Agenten diese Adresse. Dort steht, wie er ein Plugin lädt, und welche Plugins es gibt.",
    claude: "Claude Code",
    claudeText:
      "Füge den Marketplace dieses Viewers über seine Adresse hinzu und installiere dann ein Plugin.",
    claudeAfter:
      "Führe /reload-plugins aus oder starte eine neue Sitzung. Claude Code braucht dafür https. Bei einer lokalen Adresse nimm die Zip-Datei unten und füge das entpackte Verzeichnis hinzu.",
    codex: "Codex",
    originMissing:
      "Für Plugin-Downloads muss die Administration die HTTPS-Adresse des Viewers in OKF_URL eintragen.",
    codexText:
      "Führe diesen Block in Bash mit curl ab 7.68, sha256sum oder shasum, cmp und unzip aus. Ältere Kopien bleiben erhalten. Prüfe bei einem vorhandenen Marketplace vor dem Wechsel den registrierten Pfad.",
    codexAfter:
      "Gib danach in Codex /plugins ein, wähle den Marketplace und installiere ein Plugin.",
    list: "Die Plugins",
    marketplace: "Marketplace {name}.",
    version: "Version {version}",
    fromBundle: "alle Skills von {bundle}",
    fromPlugin: "ein Plugin von {bundle}",
    download: "Zip-Datei",
    onSkill: "Diesen Skill gibt es in einem Plugin für Claude Code und Codex.",
    onPlugin: "Dieses Plugin gibt es für Claude Code und Codex.",
  },
  hazards: {
    title: "Gefahrenhinweise von {bundle}",
    back: "Zurück zu {bundle}",
    text: "Die Sicherheitshinweise dieses Bundles, die schwersten zuerst, jeder mit den Seiten, zu denen er gehört.",
    none: "Dieses Bundle enthält keinen Gefahrenhinweis.",
    appliesTo: "Gilt für",
    noConcept: "Keine Seite nennt diesen Gefahrenhinweis.",
    onPage: "Gefahrenhinweise dieser Seite",
  },
  bundleFindings: {
    title: "Befunde von {bundle}",
    back: "Zurück zu {bundle}",
    text: "Was dieses Bundle von OKF oder vom OKF Structured Concept Profile nicht einhält und was der Viewer nicht so zeigen kann, wie es gemeint ist. Nichts davon hindert am Lesen. Der Text eines Befunds ist englisch.",
    conformance: "Konformität",
    conformant: "Konform mit OKF 0.3",
    notConformant: "Nicht konform mit OKF 0.3, Befunde, die das entscheiden: {n}",
    counts: "Befunde",
    onPage: "Befunde auf dieser Seite: {n}",
  },
  aboutPage: {
    title: "Über diesen Viewer",
    bundles: "Bundles",
    pages: "Seiten",
    folders: "Ordner",
    conformant: "Konform",
    builtAt: "Gelesen am",
    file: "Bibliotheksdatei",
    errors: "Fehler in der Bibliotheksdatei",
    noErrors: "Die Bibliotheksdatei ist in Ordnung.",
    orphans: "Bundles, die Ordner nennen, die aber nicht in der Bibliothek stehen",
    orphan: "{folder}: {slugs}",
    sources: "Quellen",
    findings: "Befunde",
    findingsText:
      "Die Befunde eines Bundles stehen auf seiner eigenen Seite. Diese Tabelle nennt die Bundles mit Befunden und führt dorthin.",
    bundleTable: "Die Bundles",
    bundle: "Bundle",
    version: "OKF-Version",
    conformance: "Konformität",
    yes: "ja",
    no: "{n} Fehler",
  },
};
