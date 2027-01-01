import { pathCaseRules } from "../rules/path-case.ts";
import { checkModule } from "./module.ts";

/** Paths that differ only by case collide on file systems that ignore case. */
export const pathCase = checkModule(pathCaseRules, ({ list }, report) => {
  const byLower = new Map<string, string[]>();
  for (const p of [...list.markdown, ...list.assets, ...list.dirs.filter(Boolean)]) {
    const k = p.toLowerCase();
    byLower.set(k, [...(byLower.get(k) ?? []), p]);
  }
  for (const group of byLower.values()) {
    if (group.length > 1) {
      report(
        "path-case-clash",
        group[0],
        `The paths ${group.join(", ")} differ only by case; they collide where case is ignored.`,
      );
    }
  }
});
