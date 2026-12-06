/** Reads the bundle when the server starts, so that the first reader does not wait. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { currentBundle } = await import("./lib/bundle");
  const { NotConfigured } = await import("./lib/config");
  try {
    await currentBundle();
  } catch (error) {
    if (error instanceof NotConfigured) console.warn(error.message);
    else console.error("Reading the bundle failed:", error);
  }
}
