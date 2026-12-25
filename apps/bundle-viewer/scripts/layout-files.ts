import path from "node:path";
import { format, resolveConfig } from "prettier";
import {
  LAYOUT_HEADER_COLOURS,
  type LayoutHeaderColour,
  type LayoutManifest,
  FONT_SUBSETS,
  layoutFontFamily,
  layoutTokens,
  resolveLayout,
} from "@okfmono/okf-styles/layout";
import { STANDARD_LAYOUT } from "../src/lib/layouts";

/**
 * The two files through which the build finds the layouts. `npm run layouts`
 * writes them, and `test/layout-files.test.ts` fails while one is out of date.
 */

const camel = (text: string) =>
  text.replace(/[-.]+(\w)/g, (_, letter: string) => letter.toUpperCase());

/** Formats a source as Prettier would leave it at its place in the viewer. */
async function formatted(source: string, file: string): Promise<string> {
  const filepath = path.resolve(import.meta.dirname, "..", file);
  return format(source, { ...(await resolveConfig(filepath)), filepath });
}

/**
 * The source of `src/lib/layout-files.ts`: an import for the manifest and
 * for each picture of every layout. The build needs each file by name, gives
 * it an address of its own and measures the pictures.
 */
export async function layoutFiles(layouts: LayoutManifest[]): Promise<string> {
  const imports: string[] = [];
  const entries: string[] = [];
  layouts.forEach(({ id, images }, n) => {
    // The number keeps two layouts apart whose names join to the same word.
    const name = `${camel(id)}${n}`;
    imports.push(`import ${name} from "../../layouts/${id}/layout.json";`);
    const files = new Set(
      Object.values(images ?? {}).flatMap((picture) => (picture ? [picture.file] : [])),
    );
    const pictures = [...files].sort().map((file) => {
      const picture = camel(`${name}-${file}`);
      imports.push(`import ${picture} from "../../layouts/${id}/images/${file}";`);
      return `${JSON.stringify(file)}: ${picture},`;
    });
    entries.push(
      `${JSON.stringify(id)}: { manifest: ${name}, pictures: {\n${pictures.join("\n")}\n} },`,
    );
  });
  const source = `// Written by \`npm run layouts\` from the folders under \`layouts/\`. Do not edit.
import type { StaticImageData } from "next/image";
${imports.join("\n")}

/** Every layout by its identifier: its manifest and its pictures by the names of their files. */
export const LAYOUT_FILES: Record<
  string,
  { manifest: unknown; pictures: Record<string, StaticImageData> }
> = {
${entries.join("\n")}
};
`;
  return formatted(source, "src/lib/layout-files.ts");
}

/** The `@font-face` rules of the fonts a layout brings along; a browser loads a file only when it is used. */
function fontFaces({ id, ownFonts }: LayoutManifest): string[] {
  return Object.entries(ownFonts ?? {}).flatMap(([key, { files }]) =>
    files.map(({ file, weight, italic, subset }) =>
      [
        "@font-face {",
        `font-family: "${layoutFontFamily(id, key)}";`,
        `font-style: ${italic ? "italic" : "normal"};`,
        `font-weight: ${weight};`,
        "font-display: swap;",
        `src: url("../../layouts/${id}/fonts/${file}") format("woff2");`,
        ...(subset ? [`unicode-range: ${FONT_SUBSETS[subset]};`] : []),
        "}",
      ].join("\n"),
    ),
  );
}

/**
 * The source of `src/app/layouts.css`: the rules of every layout, then the
 * fonts and the tokens of each. The standard is left out, since `variants.css` of
 * `@okfmono/okf-styles` holds it. `sheets` names the layouts with a
 * `layout.css`.
 */
export async function layoutSheet(
  layouts: LayoutManifest[],
  sheets: ReadonlySet<string>,
): Promise<string> {
  const standard = layouts.find((layout) => layout.id === STANDARD_LAYOUT)!;
  const others = layouts.filter((layout) => layout !== standard);
  const blocks = others.map((layout) => {
    const tokens = layoutTokens(resolveLayout(layout, standard));
    // A colour of the header the layout leaves out follows the page, also
    // where a custom variant changes the page.
    for (const [key, { token, follows }] of Object.entries(LAYOUT_HEADER_COLOURS)) {
      if (!layout.colors?.[key as LayoutHeaderColour]) {
        tokens[token] = `var(--color-okf-${follows})`;
      }
    }
    const lines = Object.entries(tokens).map(([name, value]) => `${name}: ${value};`);
    const faces = fontFaces(layout).map((face) => `${face}\n\n`);
    return `/* ${layout.name} */\n${faces.join("")}[data-style="${layout.id}"] {\n${lines.join("\n")}\n}`;
  });
  const source = `/* Written by \`npm run layouts\` from the folders under \`layouts/\`. Do not edit. */
${others
  .filter((layout) => sheets.has(layout.id))
  .map((layout) => `@import "../../layouts/${layout.id}/layout.css";`)
  .join("\n")}

${blocks.join("\n\n")}
`;
  return formatted(source, "src/app/layouts.css");
}
