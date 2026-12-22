import type { NextConfig } from "next";

const config: NextConfig = {
  // The packages are TypeScript source; Next.js compiles them with the application.
  transpilePackages: [
    "@okfmono/okf",
    "@okfmono/okf-accounts",
    "@okfmono/okf-comments",
    "@okfmono/okf-index",
    "@okfmono/okf-mcp",
    "@okfmono/okf-next",
    "@okfmono/okf-plugins",
    "@okfmono/okf-react",
    "@okfmono/okf-scp",
    "@okfmono/okf-sources",
    "@okfmono/okf-styles",
  ],
  // SQLite is a native module and stays outside the build.
  serverExternalPackages: ["better-sqlite3"],
};

export default config;
