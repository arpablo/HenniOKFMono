import { footnotesRules } from "../rules/footnotes.ts";
import { checkModule } from "./module.ts";

/** Footnotes of a concept that join none of its sources. */
export const footnotes = checkModule(footnotesRules, ({ pages }, report) => {
  for (const p of pages) {
    for (const { label, source } of p.citations) {
      if (source) continue;
      const at =
        p.facts.footnoteRefs.find((f) => f.value === label) ??
        p.facts.footnoteDefs.find((f) => f.value === label);
      report(
        "footnote-source",
        p.file,
        `The footnote [^${label}] matches no sources[].id; it stays an ordinary footnote.`,
        at?.line,
      );
    }
  }
});
