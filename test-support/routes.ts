import fs from "node:fs";
import path from "node:path";

/**
 * Every `route.ts` under a directory `app/` of the App Router, with its path
 * in OpenAPI notation (`[id]` and `[...path]` become `{id}` and `{path}`) and
 * its methods, whether exported as functions or as constants.
 */
export function routeFiles(root: string): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name === "route.ts") {
        const address =
          "/" +
          path
            .relative(root, dir)
            .split(path.sep)
            .map((s) => s.replace(/^\[{1,2}(?:\.{3})?([^\]]+)\]{1,2}$/, "{$1}"))
            .join("/");
        const source = fs.readFileSync(full, "utf8");
        const methods = new Set<string>();
        for (const m of source.matchAll(
          /export (?:async )?function (GET|POST|PUT|PATCH|DELETE)\b/g,
        )) {
          methods.add(m[1].toLowerCase());
        }
        for (const m of source.matchAll(/export const \{([^}]+)\}/g)) {
          for (const name of m[1].split(",")) {
            const method = name.trim();
            if (/^(GET|POST|PUT|PATCH|DELETE)$/.test(method)) methods.add(method.toLowerCase());
          }
        }
        found.set(address, methods);
      }
    }
  };
  walk(root);
  return found;
}
