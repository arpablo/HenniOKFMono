/**
 * Reads the bundle when the server starts, so that the first reader does not
 * wait, and opens the accounts, creating the first admin from the environment.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureInstance } = await import("./lib/instance");
  try {
    const setup = await ensureInstance();
    if (setup.message) console.warn(setup.message);
  } catch (error) {
    console.error("Opening the accounts failed:", error);
  }
  const { currentBundle } = await import("./lib/bundle");
  const { NotConfigured } = await import("./lib/config");
  try {
    await currentBundle();
  } catch (error) {
    if (error instanceof NotConfigured) console.warn(error.message);
    else console.error("Reading the bundle failed:", error);
  }
}
