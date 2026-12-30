import type { Texts } from "./en.ts";

/** Die Texte der Website auf Deutsch. */
export const de: Texts = {
  title: "OKF Viewer für Mac, Windows und Linux",
  description:
    "Ein Befehl, und aus Ordnern voller Markdown wird etwas, das man gern liest. Der OKF Viewer für den Desktop, kostenlos und ohne Konto.",
  product: "Desktop",
  language: "Sprache",
  newsTag: "Neu",
  news: "Den OKF Viewer gibt es jetzt für den Desktop",
  line1: "Reinziehen.",
  line2: "Loslesen.",
  line3: "Entdecken.",
  intro:
    "Irgendwo auf deiner Platte liegt ein Ordner voller Markdown, den niemand zweimal öffnet. Zieh ihn auf den OKF Viewer, und er wird zu etwas, das du lesen willst: mit Inhaltsverzeichnis, Suche, Graph und Maps, die dich hindurchführen.",
  toInstall: "Mit einer Zeile installieren",
  toTour: "Zeig mir, was sie kann",
  meta: ["Kostenlos und quelloffen", "Kein Konto", "Kein Server"],
  shotAlt: "Der OKF Viewer zeigt die Seite The Starry Night, links das Inhaltsverzeichnis",
  installTitle: "Eine Zeile. Dann liest du.",
  installText:
    "Wähle dein System, kopiere den Befehl, füge ihn ein. Die App öffnet sich von selbst.",
  installLegend: "Dein System",
  copy: "Befehl kopieren",
  copied: "Kopiert. Jetzt einfügen.",
  manual: "Markiert. Kopiere ihn mit der Tastatur.",
  script: "Erst das Skript lesen",
  systems: {
    mac: {
      name: "Mac",
      where: "Terminal",
      steps: [
        ["Terminal öffnen", "Cmd und Leertaste drücken, Terminal tippen, Enter."],
        [
          "Befehl einfügen",
          "Er nimmt die Version für Apple Silicon oder Intel und legt sie in Programme.",
        ],
        ["Ordner reinziehen", "Aufs Fenster oder auf das Symbol im Dock."],
      ],
      note: "Die App ist nicht von Apple signiert. Mit diesem Befehl installiert öffnet sie ohne Nachfrage, und der Schutz von macOS bleibt eingeschaltet.",
    },
    windows: {
      name: "Windows",
      where: "PowerShell",
      steps: [
        ["PowerShell öffnen", "Windows-Taste drücken, PowerShell tippen, Enter."],
        [
          "Befehl einfügen",
          "Er installiert die App nur für deinen Benutzer. Administratorrechte brauchst du nicht.",
        ],
        ["Ordner reinziehen", "Aufs Fenster, oder du öffnest ihn über das Menü Ablage."],
      ],
      note: "Für 64-Bit-Windows auf Intel und AMD. Das Installationsprogramm ist nicht signiert. Falls Windows warnt, geht es mit „Weitere Informationen“ und „Trotzdem ausführen“ weiter.",
    },
    linux: {
      name: "Linux",
      where: "Shell",
      steps: [
        ["Terminal öffnen", "Jede Shell mit curl genügt."],
        [
          "Befehl einfügen",
          "Er legt das AppImage in ~/.local/bin und trägt die App in dein Menü ein.",
        ],
        ["Ordner reinziehen", "Aufs Fenster, oder du öffnest ihn über das Menü Ablage."],
      ],
      note: "Für x86-64. Ein AppImage braucht FUSE 2. Fehlt es, nennt dir das Skript das passende Paket.",
    },
  },
  preview:
    "Das ist eine Vorabversion, der Download ist etwa 160 MB groß. Mit demselben Befehl holst du dir später die neueste.",
  tourTitle: "Was mit deinem Ordner passiert",
  tourText:
    "Die App liest immer ein Bundle: einen Ordner mit Markdown-Seiten im Open Knowledge Format oder eine Zip-Datei davon. Sie ändert darin keine einzige Datei. Die Bildschirmfotos hier kommen direkt aus der App.",
  chapters: {
    details: {
      roof: "Dahinterschauen",
      title: "Jede Seite hat eine zweite Seite",
      text: "Wer hat das geschrieben, und hat es jemand geprüft? Die Seitendetails zeigen Herkunft, Quellen und Datum und jede Seite, die hierher verweist. Ein Abzeichen unter dem Titel sagt, ob ein Mensch sie geprüft hat.",
      alt: "Die Seitendetails von The Starry Night mit den Seiten, die darauf verweisen",
    },
    graph: {
      roof: "Entdecken",
      title: "Sieh, was zusammengehört",
      text: "189 Seiten, 1.684 Verweise, ein Bild. Der Graph zeigt, worum sich alles dreht, für das ganze Bundle oder rund um eine einzelne Seite. Ein Klick bringt dich hin.",
      alt: "Der Graph eines Bundles über Gemälde, die Seiten als farbige Punkte mit ihren Verweisen",
    },
    tags: {
      roof: "Stöbern",
      title: "Folge einem Wort",
      text: "Barock, Gold, Preise: Die Tag-Wolke zeigt auf einen Blick, worum es in einem Bundle geht. Je größer das Wort, desto mehr Seiten tragen es. Nimm eins und schau, wohin es führt. Mit Typen geht das genauso.",
      alt: "Die Tag-Wolke des Bundles über Gemälde, painter und painting sind die größten Wörter",
    },
    search: {
      roof: "Finden",
      title: "Eine halbe Erinnerung genügt",
      text: "Die Suche geht durch Titel, Beschreibungen, Tags und den ganzen Text und markiert, was sie gefunden hat. Filter grenzen nach Typ, Status oder Vertrauen ein.",
      alt: "Die Suche nach night findet Nighthawks, The Starry Night und The Night Watch",
    },
    map: {
      roof: "Folgen",
      title: "Jemand kennt den Weg schon",
      text: "Eine Map ist ein Weg durch ein Bundle. Klappe ihre Seiten dort auf, wo sie stehen, lies weiter, ohne die Stelle zu verlieren, oder nimm die ganze Map als eBook mit.",
      alt: "Die Map History of Painting, unter jedem Stil stehen seine Gemälde",
    },
    layout: {
      roof: "Verkleiden",
      title: "Ein Kochbuch darf so aussehen",
      text: "Ein Bundle kann sein eigenes Aussehen mitbringen. Rezepte liegen auf weißem Leinen, ein Handbuch bleibt schlicht. Fünf Layouts sind eingebaut, von sachlich bis zum Nilpferd mit Zylinder.",
      alt: "Ein Rezept für Spaghetti alla carbonara im Layout Cookbook",
    },
    hazards: {
      roof: "Aufpassen",
      title: "Warnungen, die du nicht übersiehst",
      text: "In einer Anleitung zählt manchmal ein Satz mehr als alle anderen. Gefahr, Warnung, Vorsicht und Hinweis heben sich in ihrer eigenen Farbe ab, genau dort, wo du sie brauchst.",
      alt: "Die Seite Descaling mit einem Vorsichtshinweis zur Säure im Entkalker",
    },
    agent: {
      roof: "Fragen",
      title: "Lass deine KI mitlesen",
      text: "Kopiere einen Eintrag aus dem Menü Ablage in Claude Code oder Codex. Ab dann durchsucht und liest dein Agent dieselben Seiten wie du, auch wenn die App geschlossen ist. Ohne Schlüssel, ohne offenen Port.",
      alt: "Ein kleiner Karteischrank aus Walnuss mit einer offenen Schublade, darauf ein Gehirn aus gebürstetem Stahl",
    },
  },
  alsoTitle: "Und es steckt noch mehr drin",
  also: [
    [
      "Ordner oder Zip",
      "Zieh rein, was du hast. Beim nächsten Start ist dein letztes Bundle wieder da.",
    ],
    ["Immer aktuell", "Ändere eine Datei, und die Seite zieht nach wenigen Sekunden nach."],
    [
      "Einbettungen",
      "Eine Seite kann einen Teil einer anderen zeigen. Einmal geschrieben, überall richtig.",
    ],
    ["Vokabular", "Ein Bundle kann seine Typen und Tags selbst erklären."],
    ["Seiten zum Umblättern", "Vor und zurück blättern wie in einem Buch."],
    ["Deine Schalter", "Schalte ab, was du nicht brauchst. Das Zahnrad führt hin."],
    ["Befunde", "Die App sagt dir, wo ein Bundle gegen die Regeln des Formats verstößt."],
    ["Zwei Sprachen", "Die Oberfläche spricht Deutsch und Englisch."],
  ],
  exampleTitle: "Kein Bundle zur Hand?",
  exampleText:
    "Nimm eins von uns: berühmte Gemälde, ein Kochbuch, eine Kaffeemaschine. Lade die Sammlung herunter, entpacke sie und zieh einen Ordner aus bundles aufs Fenster.",
  example: "Beispiel-Bundles holen",
  moreRoof: "Lust auf mehr?",
  moreTitle: "Die Desktop-App ist die Taschenausgabe",
  moreText:
    "Der große OKF Viewer läuft im Browser und bringt deinem Team eine ganze Bibliothek.",
  moreItems: [
    ["Viele Bundles", "Eine Bibliothek mit Ordnern und einer Suche über alles."],
    ["Dein Team", "Konten, Rollen und Kommentare direkt an der Seite."],
    ["Lebendige Quellen", "Bundles direkt aus Git, dazu Konverter für Obsidian und CSV."],
    ["Deine Agenten", "Sie lesen übers Netz mit und hinterlassen eigene Kommentare."],
  ],
  more: "Den OKF Viewer entdecken",
  source: "Quellcode",
  format: "Das Open Knowledge Format",
  footer: "Zeigt Bundles im Open Knowledge Format",
};
