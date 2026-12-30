/** The texts of the website in English; `de.ts` has the same keys. */
export const en = {
  title: "OKF Viewer for Mac, Windows and Linux",
  description:
    "One command, and folders of Markdown become a place you like to read. The OKF Viewer for the desktop, free, without an account.",
  product: "Desktop",
  language: "Language",
  newsTag: "New",
  news: "The OKF Viewer now runs on your desktop",
  line1: "Drop it.",
  line2: "Read it.",
  line3: "Explore it.",
  intro:
    "Somewhere on your disk lies a folder full of Markdown that nobody opens twice. Drop it on the OKF Viewer, and it turns into something you want to read: with a table of contents, search, a graph and maps that lead you through.",
  toInstall: "Install in one line",
  toTour: "See what it does",
  meta: ["Free and open source", "No account", "No server"],
  shotAlt: "The OKF Viewer shows the page The Starry Night, with the contents on the left",
  installTitle: "One line. Then you read.",
  installText: "Pick your system, copy the command, paste it. The app opens by itself.",
  installLegend: "Your system",
  copy: "Copy command",
  copied: "Copied. Now paste it.",
  manual: "Selected. Copy it with the keyboard.",
  script: "Read the script first",
  systems: {
    mac: {
      name: "Mac",
      where: "Terminal",
      steps: [
        ["Open the Terminal", "Press Cmd and the space bar, type Terminal, press Enter."],
        [
          "Paste the command",
          "It picks the build for Apple silicon or Intel and puts it into Applications.",
        ],
        ["Drop a folder", "Onto the window or onto the icon in the Dock."],
      ],
      note: "The app is not signed by Apple. Installed with this command it opens without a question, and the protection of macOS stays switched on.",
    },
    windows: {
      name: "Windows",
      where: "PowerShell",
      steps: [
        ["Open PowerShell", "Press the Windows key, type PowerShell, press Enter."],
        [
          "Paste the command",
          "It installs the app for your user alone. No administrator needed.",
        ],
        ["Drop a folder", "Onto the window, or open one from the menu File."],
      ],
      note: "For 64-bit Windows on Intel and AMD. The installer is not signed. If Windows warns you, More info and then Run anyway goes on.",
    },
    linux: {
      name: "Linux",
      where: "Shell",
      steps: [
        ["Open a terminal", "Any shell with curl will do."],
        [
          "Paste the command",
          "It puts the AppImage into ~/.local/bin and adds the app to your menu.",
        ],
        ["Drop a folder", "Onto the window, or open one from the menu File."],
      ],
      note: "For x86-64. An AppImage needs FUSE 2. If it is missing, the script tells you which package to install.",
    },
  },
  preview:
    "This is a preview build and about 160 MB to download. Run the same command again to get the newest one.",
  tourTitle: "What happens to your folder",
  tourText:
    "The app reads one bundle at a time: a folder of Markdown pages in the Open Knowledge Format, or a zip file of one. It never changes a single file in it. The screenshots here come straight from the app.",
  chapters: {
    details: {
      roof: "Look behind it",
      title: "Every page has a second side",
      text: "Who wrote this, and has anyone checked it? Page details show the origin, the sources and the date, and every page that links here. A badge below the title says whether a person reviewed it.",
      alt: "The page details of The Starry Night, with the pages that link to it",
    },
    graph: {
      roof: "Discover",
      title: "See what belongs together",
      text: "189 pages, 1,684 links, one picture. The graph shows what everything revolves around, for the whole bundle or around a single page. A click takes you there.",
      alt: "The graph of a bundle about paintings, its pages as coloured dots with links between them",
    },
    tags: {
      roof: "Browse",
      title: "Follow a word",
      text: "Baroque, gold, prices: the tag cloud shows at a glance what a bundle is about. The bigger the word, the more pages carry it. Pick one and see where it leads. Types work the same way.",
      alt: "The tag cloud of the bundle about paintings, painter and painting are the largest words",
    },
    search: {
      roof: "Find",
      title: "Half a memory is enough",
      text: "The search looks through titles, descriptions, tags and the full text, and marks what it found. Filters narrow it down by type, status or trust.",
      alt: "The search for night finds Nighthawks, The Starry Night and The Night Watch",
    },
    map: {
      roof: "Follow",
      title: "Someone already knows the way",
      text: "A map is a path through a bundle. Unfold its pages right where they stand, read on without losing your place, or take the whole map with you as an e-book.",
      alt: "The map History of Painting, its paintings listed below the styles",
    },
    layout: {
      roof: "Dress up",
      title: "A cookbook should look like one",
      text: "A bundle can bring its own look. Recipes come on white linen, a manual stays plain. Five layouts are built in, from sober to a hippo in a top hat.",
      alt: "A recipe for spaghetti alla carbonara in the layout Cookbook",
    },
    hazards: {
      roof: "Take care",
      title: "Warnings you cannot miss",
      text: "In a manual, one sentence can matter more than all others. Danger, warning, caution and notice stand out in their own colour, right where you need them.",
      alt: "The page Descaling with a caution about the acid in the descaler",
    },
    agent: {
      roof: "Ask",
      title: "Let your AI read along",
      text: "Copy one entry from the menu File into Claude Code or Codex. From then on your agent searches and reads the same pages as you, even while the app is closed. No key, no open port.",
      alt: "A small walnut card cabinet with one drawer open, a brain of brushed steel on top",
    },
  },
  alsoTitle: "And there is more inside",
  also: [
    ["Folder or zip", "Drop either one. Next time the app opens your last bundle by itself."],
    ["Always current", "Change a file, and the page follows within seconds."],
    ["Embeds", "A page can show a part of another one. Written once, right everywhere."],
    ["Vocabulary", "A bundle can explain its own types and tags."],
    ["Pages that turn", "Next and Previous turn the leaf like a book."],
    ["Your switches", "Turn off what you do not need. The gear leads there."],
    ["Findings", "The app tells you where a bundle breaks the rules of the format."],
    ["Two languages", "The interface speaks English and German."],
  ],
  exampleTitle: "No bundle at hand?",
  exampleText:
    "Borrow one of ours: famous paintings, a cookbook, a coffee machine. Download the collection, unpack it and drop a folder from bundles onto the window.",
  example: "Get the example bundles",
  moreRoof: "Hungry for more?",
  moreTitle: "The desktop app is the pocket edition",
  moreText: "The full OKF Viewer runs in the browser and brings a whole library to your team.",
  moreItems: [
    ["Many bundles", "A library with folders and one search across all of it."],
    ["Your team", "Accounts, roles, and comments right on the page."],
    ["Live sources", "Bundles straight from Git, and converters for Obsidian and CSV."],
    ["Your agents", "They read over the network and leave comments of their own."],
  ],
  more: "Discover the OKF Viewer",
  source: "Source code",
  format: "The Open Knowledge Format",
  footer: "Shows bundles in the Open Knowledge Format",
};

export type Texts = typeof en;
