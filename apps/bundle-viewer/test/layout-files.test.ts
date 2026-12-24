import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { checkLayouts } from "../scripts/layout-check";
import { layoutFiles, layoutSheet } from "../scripts/layout-files";

/**
 * The list and the style sheet through which the build finds the layouts.
 * `npm run layouts` writes them with this test, which therefore imports
 * neither: a written list may name a layout or a picture that is gone.
 */

const APP = path.resolve(import.meta.dirname, "..");
const LAYOUTS = path.join(APP, "layouts");

// A failure here after a change of a folder: `npm run layouts` writes both anew.
it("the list and the style sheet of the layouts say what the folders say", async () => {
  const { layouts } = checkLayouts(LAYOUTS);
  await expect(await layoutFiles(layouts)).toMatchFileSnapshot(
    path.join(APP, "src/lib/layout-files.ts"),
  );
  const sheets = new Set(
    layouts
      .map((layout) => layout.id)
      .filter((id) => fs.existsSync(path.join(LAYOUTS, id, "layout.css"))),
  );
  await expect(await layoutSheet(layouts, sheets)).toMatchFileSnapshot(
    path.join(APP, "src/app/layouts.css"),
  );
});
