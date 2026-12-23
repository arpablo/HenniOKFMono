import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./test-support/build-in-process.ts", "./test-support/open-index.ts"],
    // The tests write many small files and databases, which takes several
    // times as long on Windows.
    ...(process.platform === "win32" && { testTimeout: 60_000, hookTimeout: 60_000 }),
    include: [
      "packages/*/test/**/*.test.{ts,tsx}",
      "apps/*/test/**/*.test.{ts,tsx}",
      "tutorial/*/test/**/*.test.{ts,tsx}",
      "tests/**/*.test.{ts,tsx}",
    ],
  },
});
