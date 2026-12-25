import { registerHooks } from "node:module";

/**
 * Lets a command of this repository load its TypeScript: Node.js strips the
 * types itself, and some modules import their neighbours without the
 * extension. Import it before the first module in TypeScript, which then has
 * to be loaded with `await import()`.
 */

/* global console, process */

if (!registerHooks || !process.features.typescript) {
  console.error(`This command needs Node.js 22.18 or newer; this is ${process.version}.`);
  process.exit(2);
}

registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (!specifier.startsWith(".") || error.code !== "ERR_MODULE_NOT_FOUND") throw error;
      return next(`${specifier}.ts`, context);
    }
  },
});
