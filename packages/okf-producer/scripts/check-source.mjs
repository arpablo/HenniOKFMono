/**
 * Checks a web service that delivers bundles, as a viewer would read it:
 *
 *   npm run check-source -- <address of the list of bundles>
 *   npm run check-source -- <address> --token-variable OKF_SOURCE_NOTES
 *   npm run check-source -- <address> --fail-on warning   # error (the default), warning, info or never
 *
 * It ends with 0 when all is well, with 1 when the service breaks a rule or
 * a finding is as grave as `--fail-on` says, and with 2 for a wrong call.
 */

/* global process */

import "./typescript.mjs";

const { checkSourceCommand } = await import("../src/check-source.ts");
process.exitCode = await checkSourceCommand(process.argv.slice(2));
