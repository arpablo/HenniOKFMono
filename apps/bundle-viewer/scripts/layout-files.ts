import path from "node:path";
import { format, resolveConfig } from "prettier";
import type { LayoutManifest } from "@okfmono/okf-styles/layout";

/**
 * The source of `src/lib/layout-files.ts`: an import for the manifest and
 * for each picture of every layout. The build needs each file by name, gives
 * it an address of its own and measures the pictures. `npm run layouts`
 * writes it, and `test/layouts.test.ts` fails while it is out of date.
 */

const camel = (text: string) =>
  text.replace(/[-.]+(\w)/g, (_, letter: string) => letter.toUpperCase());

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
  const filepath = path.resolve(import.meta.dirname, "../src/lib/layout-files.ts");
  return format(source, { ...(await resolveConfig(filepath)), filepath });
}
