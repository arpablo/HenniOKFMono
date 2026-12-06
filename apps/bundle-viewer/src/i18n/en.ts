import { okfEn } from "@okfmono/okf-react/labels-en";

/** The texts of the application in English, the source; the sections of `okfEn` included. */
export const en = {
  ...okfEn,
  app: {
    skip: "Skip to the content",
    menu: "Main menu",
    home: "Start",
    search: "Search",
    graph: "Graph",
    tags: "Tags",
    about: "About this bundle",
    language: "Language",
    languages: { en: "English", de: "Deutsch" },
    footer: "Shows one bundle in the Open Knowledge Format",
    notFound: "This page does not exist in the bundle.",
    toStart: "To the start page",
  },
  setup: {
    title: "No bundle configured",
    text: "Set the environment variable OKF_BUNDLE to the path of the bundle, a directory or a zip file, and start the application again.",
    unreadableTitle: "The bundle cannot be read",
    unreadableText:
      "The configured path holds no bundle that could be read. The page “About this bundle” names the reason.",
  },
  searchPage: {
    title: "Search",
    field: "Search the bundle",
    submit: "Search",
    apply: "Apply filters",
    intro: "Every page of the bundle, with its title, description, tags and text.",
  },
  graphPage: {
    title: "Graph",
    intro:
      "The pages of the bundle and the links between them, coloured by type. A click on a page opens it.",
    options: "Show",
    files: "Index and log files",
    orphans: "Pages without links",
    apply: "Apply",
  },
  aboutPage: {
    title: "About this bundle",
    bundle: "Bundle",
    okfVersion: "OKF version",
    pages: "Pages",
    conformance: "Conformance",
    conformant: "Conformant to OKF {version}",
    notConformant: "Not conformant: {n} errors",
    builtAt: "Read at",
    source: "Source",
    findings: "Findings",
  },
};

export type Texts = typeof en;
