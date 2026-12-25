import { parseArgs } from "node:util";
import type { Severity } from "@okfmono/okf/findings";
import { checkSource, tokenFromEnvironment } from "@okfmono/okf-sources/source";
import { checkRepeated, checkReport, checkSources } from "./check.ts";

/** The command `npm run check-source`; `scripts/check-source.mjs` describes it. */

const USAGE =
  "npm run check-source -- <address> [--token-variable OKF_SOURCE_...] [--fail-on error|warning|info|never]";

const GRAVE: Record<string, readonly Severity[]> = {
  error: ["error"],
  warning: ["error", "warning"],
  info: ["error", "warning", "info"],
  never: [],
};

export type Output = { log: (text: string) => void; error: (text: string) => void };

/** Runs the command and returns its exit code. */
export async function checkSourceCommand(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
  out: Output = console,
): Promise<number> {
  const wrong = (text: string) => {
    out.error(text);
    return 2;
  };
  let values: { "token-variable"?: string; "fail-on": string; help: boolean };
  let positionals: string[];
  try {
    ({ values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        "token-variable": { type: "string" },
        "fail-on": { type: "string", default: "error" },
        help: { type: "boolean", short: "h", default: false },
      },
    }));
  } catch (error) {
    return wrong(`${(error as Error).message}\n${USAGE}`);
  }
  if (values.help) {
    out.log(USAGE);
    return 0;
  }
  if (positionals.length !== 1 || !Object.hasOwn(GRAVE, values["fail-on"])) return wrong(USAGE);
  const checked = checkSource({
    id: "service",
    kind: "service",
    url: positionals[0],
    tokenVariable: values["token-variable"],
  });
  if (!checked.ok) return wrong(checked.reason);
  const { source } = checked;
  if (source.kind !== "service") return wrong(USAGE);
  const token = tokenFromEnvironment(source, env);
  if (values["token-variable"] && !token) {
    return wrong(`The variable ${values["token-variable"]} is not set.`);
  }

  const result = await checkSources([source], { token: () => token });
  out.log(checkReport(result));
  // A service that cannot be read at all has nothing to compare.
  if (result.bundles.length === 0) return 1;
  const repeated = await checkRepeated(source, () => token);
  for (const text of repeated) out.log(`  error   ${text}`);
  if (repeated.length === 0) out.log("Two fetches gave the same versions and contents.");
  const findings = [...result.problems, ...result.bundles.flatMap((b) => b.findings)];
  const failed =
    // A bundle that was not taken breaks the interface, whatever is asked of the pages.
    result.problems.some((f) => f.code === "source-fetch") ||
    repeated.length > 0 ||
    findings.some((f) => GRAVE[values["fail-on"]].includes(f.severity));
  return failed ? 1 : 0;
}
