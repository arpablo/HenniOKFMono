/** Reads the library when the server starts, so that the first reader does not wait. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { currentLibrary } = await import("./lib/library");
  const { NotConfigured } = await import("./lib/config");
  try {
    await currentLibrary();
  } catch (error) {
    if (error instanceof NotConfigured) console.warn(error.message);
    else console.error("Reading the library failed:", error);
  }
}
