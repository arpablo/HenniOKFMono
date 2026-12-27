import path from "node:path";
import type { NextConfig } from "next";
import { devOrigins } from "./src/lib/dev-origins.ts";
import { sourceVersion } from "./src/lib/release-version.ts";

// The server reads this file at its start, so /status finds the version. The
// server of the image does not; its environment brings the version.
process.env.OKF_VERSION ||= sourceVersion(import.meta.dirname) ?? "";

/**
 * The packages ship TypeScript source and are compiled with the
 * application; SQLite stays a native module of Node.
 */
const config: NextConfig = {
  transpilePackages: [
    "@okfmono/okf",
    "@okfmono/okf-accounts",
    "@okfmono/okf-comments",
    "@okfmono/okf-embeddings",
    "@okfmono/okf-index",
    "@okfmono/okf-mcp",
    "@okfmono/okf-next",
    "@okfmono/okf-plugins",
    "@okfmono/okf-react",
    "@okfmono/okf-scp",
    "@okfmono/okf-sources",
    "@okfmono/okf-styles",
  ],
  // The runtime of the embedding model is native too, and loaded only when
  // OKF_EMBEDDING_MODEL names a model.
  serverExternalPackages: ["better-sqlite3", "@huggingface/transformers", "onnxruntime-node"],
  // Its binding is required by a computed path, which the tracing cannot follow.
  outputFileTracingIncludes: {
    "/mcp": ["../../node_modules/onnxruntime-node/bin/napi-v3/linux/**"],
  },
  // The image of docker/Dockerfile runs the server of the standalone output.
  // The root of the workspace is its root, so that the packages and the
  // modules they need are traced along.
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  poweredByHeader: false,
  // `npm run viewer` is the development server. It refuses its scripts to
  // any host but localhost, and a page opened from another device stays dead.
  allowedDevOrigins: devOrigins(process.env),
  // A cover image of a folder has up to 10 MB; a server action takes 1 MB by default.
  experimental: { serverActions: { bodySizeLimit: "11mb" } },
  // The pages of the guests and of the extensions became one.
  async redirects() {
    return [
      {
        source: "/settings/access",
        destination: "/settings/viewer#guests",
        permanent: false,
      },
      {
        source: "/settings/extensions",
        destination: "/settings/viewer#extensions",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default config;
