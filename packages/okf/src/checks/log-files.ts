import { logFilesRules } from "../rules/log-files.ts";
import { checkModule } from "./module.ts";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function validIsoDate(text: string): boolean {
  const m = ISO_DATE.exec(text);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.toISOString().slice(0, 10) === text;
}

/** Log files: no front matter, date headings YYYY-MM-DD, newest first. */
export const logFiles = checkModule(logFilesRules, ({ pages }, report) => {
  for (const p of pages) {
    if (p.kind !== "log") continue;
    if (p.hasFrontMatter) report("log-front-matter", p.file, "A log.md has front matter.", 1);
    let previous: string | null = null;
    for (const h of p.facts.level2) {
      if (!validIsoDate(h.value)) {
        report(
          "log-date",
          p.file,
          `The heading "${h.value}" is not a date YYYY-MM-DD.`,
          h.line,
        );
        continue;
      }
      if (previous !== null && h.value > previous) {
        report(
          "log-order",
          p.file,
          `The date ${h.value} stands after ${previous}; the newest date comes first.`,
          h.line,
        );
      }
      previous = h.value;
    }
  }
});
