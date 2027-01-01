import { readMaps } from "../maps.ts";
import { mapsRules } from "../rules/maps.ts";
import { checkModule, reportAll } from "./module.ts";

/** Reads the maps and checks them. */
export const maps = checkModule(mapsRules, ({ pages, files }, report) => {
  const read = readMaps(
    pages.map((p) => ({
      file: p.file,
      kind: p.kind,
      type: typeof p.frontMatter?.type === "string" ? p.frontMatter.type : null,
      body: p.body,
      bodyLine: p.bodyLine,
    })),
    files,
  );
  reportAll(report, read.findings);
  return read.maps;
});
