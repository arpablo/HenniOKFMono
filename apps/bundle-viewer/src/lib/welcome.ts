/**
 * The fixed parts of the welcome page, the landing page of the OKF Viewer:
 * the chapters with their images, the roles, the figures and the cookie of
 * the first visit. The texts stand in the label sets under `welcome`. Only
 * fixed facts about the application: no bundles, no accounts, no numbers
 * from the library, because the page is open without signing in.
 */

/** The address of the welcome page. */
export const WELCOME_PATH = "/welcome";

/**
 * The cookie that remembers that a browser has been here before: the start
 * page leads a browser without it to the welcome page once (`src/proxy.ts`).
 * No personal data, no session.
 */
export const WELCOME_COOKIE = "okf-welcome";
export const WELCOME_COOKIE_VALUE = "seen";
/** 400 days, the longest life a browser grants a cookie. */
export const WELCOME_COOKIE_MAX_AGE = 60 * 60 * 24 * 400;

/** The images of the page; everything under `public/` is open to a guest. */
const IMAGES = "/illustrations/welcome";
export const END_IMAGE = "/illustrations/bundle.webp";

/**
 * The trust tiers of the demonstration at the top, each with an example of
 * front matter that leads to it (the texts under `welcome.demo.tiers`).
 */
export const TIERS = ["human-reviewed", "machine-confirmed", "unverified"] as const;

/** The chapters in their order, each with the key of its texts, its image and the one under Rhino. */
export const CHAPTERS = [
  { id: "read", image: `${IMAGES}/home.webp`, rhino: "folders" },
  { id: "trust", image: `${IMAGES}/trust.webp`, rhino: "trust" },
  { id: "find", image: "/illustrations/folder.webp", rhino: "library" },
  { id: "sources", image: "/settings/sources.webp", rhino: "sources" },
  { id: "agents", image: `${IMAGES}/agents.webp`, rhino: "agents" },
  { id: "layout", image: "/settings/styles.webp", rhino: "styles" },
] as const;

/**
 * The roles of "Where do you start?", each with the page of the application
 * where it begins.
 */
export const ROLES = [
  { id: "reader", href: "/" },
  { id: "admin", href: "/settings" },
  { id: "agent", href: "/agents.md" },
] as const;

/**
 * The figures. They follow from the application itself: the roles of the
 * accounts (user, admin, agent), the languages of the interface (English,
 * German) and the rule that the application never changes a bundle.
 */
export const FIGURES = [
  { id: "roles", value: 3 },
  { id: "languages", value: 2 },
  { id: "changes", value: 0 },
] as const;

/**
 * The groups of the list of every feature, in their order. What a group
 * holds stands in the label sets under `welcome.groups`.
 */
export const GROUPS = [
  "reading",
  "finding",
  "trust",
  "together",
  "extensions",
  "agents",
  "library",
  "look",
] as const;

/** The place of the section about connecting an agent on the page. */
export const CONNECT_SECTION = "welcome-connect";

/** The place of the section about installing on the page. */
export const INSTALL_SECTION = "welcome-install";

/** A list of `name: text` in one text, separated by `|`. */
export function named(text: string): Array<{ name: string; text: string }> {
  return parts(text).map((part) => {
    const at = part.indexOf(": ");
    return { name: part.slice(0, at), text: part.slice(at + 2) };
  });
}

/** A list in one text, separated by `|`, as the label sets keep it. */
export function parts(text: string): string[] {
  return text
    .split("|")
    .map((p) => p.trim())
    .filter(Boolean);
}
