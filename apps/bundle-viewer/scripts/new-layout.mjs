/**
 * Begins a layout of the OKF Viewer as a copy of `layout-template/`:
 *
 *   npm run new-layout -- <id> "<Name>"
 *
 * The identifier becomes the name of the folder under `layouts/` and never
 * changes later, since a stored choice names it. The copy looks like OKF
 * until its values change. A folder that exists stays as it is.
 */

/* global console, process */

import fs from "node:fs";
import path from "node:path";

const APP = path.resolve(import.meta.dirname, "..");
const [id = "", name = "", ...rest] = process.argv.slice(2);

function stop(message) {
  console.error(message);
  process.exit(1);
}

// The check of `npm run layouts` decides; this only stops a folder that could never pass.
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !/^[^"\\\p{Cc}*]+$/u.test(name) || rest.length) {
  stop('npm run new-layout -- <id> "<Name>", the id in lowercase with hyphens');
}
const folder = path.join(APP, "layouts", id);
if (fs.existsSync(folder)) stop(`layouts/${id} exists already.`);

fs.mkdirSync(folder);
for (const file of ["layout.json", "layout.css"]) {
  const template = fs.readFileSync(path.join(APP, "layout-template", file), "utf8");
  const own = template.replaceAll('"template"', () => `"${id}"`);
  fs.writeFileSync(
    path.join(folder, file),
    own.replace(/"Template"|layout Template\b/, (found) =>
      found.replace("Template", () => name),
    ),
  );
}
console.log(`apps/bundle-viewer/layouts/${id}/ looks like OKF so far.

1. Change layout.json, and layout.css where values are not enough.
2. npm run layouts
3. OKF_STYLE=${id} npm run viewer

manuals/developer-handbook/layouts/reference.md explains every key.`);
