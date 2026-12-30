import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { de } from "./i18n/de.ts";
import { en } from "./i18n/en.ts";
import { type Addresses, page, SCRIPTS } from "./page.ts";

/**
 * Builds the website into a directory. The look is that of the OKF Viewer
 * because its parts are taken from there at build time: the fonts, the tokens
 * of the layout OKF, the style sheet of the welcome page and its pictures.
 * The scripts that install the app come from `apps/desktop`. It needs
 * Node.js alone, no package.
 */
export function build(out: string, addresses: Addresses): void {
  const root = resolve(import.meta.dirname, "../../..");
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  const styles = "packages/okf-styles";
  const viewer = "apps/bundle-viewer";

  const tokens = /\[data-style="okf"\] \{[^}]*\}/.exec(read(`${styles}/src/variants.css`))?.[0];
  if (!tokens) throw new Error("The tokens of the layout OKF are not in variants.css.");
  const fonts = read(`${styles}/src/fonts.css`).replaceAll('url("../fonts/', 'url("/fonts/');

  mkdirSync(join(out, "images"), { recursive: true });
  const css = [
    fonts,
    tokens,
    read(`${viewer}/src/app/welcome/welcome.css`),
    read("apps/desktop-site/src/site.css"),
  ].join("\n");
  writeFileSync(join(out, "style.css"), css);
  // In the address, so that a new page never meets an old style sheet.
  const version = createHash("sha256").update(css).digest("hex").slice(0, 8);
  cpSync(join(root, styles, "fonts"), join(out, "fonts"), { recursive: true });
  cpSync(join(root, "apps/desktop-site/images"), join(out, "images"), { recursive: true });
  for (const name of ["mark.svg", "agents.webp"])
    cpSync(join(root, viewer, "layouts/okf/images", name), join(out, "images", name));
  for (const name of ["site.js", "nginx.conf"])
    cpSync(join(import.meta.dirname, name), join(out, name));
  for (const name of Object.values(SCRIPTS))
    cpSync(join(root, "apps/desktop", name), join(out, name));
  for (const [locale, texts] of [
    ["en", en],
    ["de", de],
  ] as const) {
    mkdirSync(join(out, locale), { recursive: true });
    writeFileSync(join(out, locale, "index.html"), page(locale, texts, addresses, version));
  }
}

if (import.meta.main) {
  const { SITE_URL, VIEWER_URL } = process.env;
  if (!SITE_URL || !VIEWER_URL) {
    console.error("SITE_URL and VIEWER_URL must be set, see README.md.");
    process.exit(1);
  }
  const out = resolve(process.argv[2] ?? "dist");
  build(out, {
    site: SITE_URL.replace(/\/$/, ""),
    viewer: `${VIEWER_URL.replace(/\/$/, "")}/welcome`,
    repository: "https://github.com/arpablo/HenniOKFMono",
    examples: "https://github.com/arpablo/HenniOKFExamples",
  });
  console.log(`Built into ${out}.`);
}
