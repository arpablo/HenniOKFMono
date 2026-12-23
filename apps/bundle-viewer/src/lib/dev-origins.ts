/**
 * The hosts from which a browser may use the development server besides
 * `localhost`: those of `OKF_URL` and `OKF_TRUSTED_ORIGINS`, the addresses
 * where signing in is allowed. `next.config.ts` hands them to Next.js as
 * `allowedDevOrigins`; the server of a build does not look at them.
 */
export function devOrigins(env: Record<string, string | undefined>): string[] {
  const hosts = new Set<string>();
  for (const raw of [env.OKF_URL ?? "", ...(env.OKF_TRUSTED_ORIGINS ?? "").split(",")]) {
    try {
      const url = new URL(raw.trim());
      if (url.protocol === "http:" || url.protocol === "https:") hosts.add(url.hostname);
    } catch {
      // An empty or invalid address names no host.
    }
  }
  return [...hosts];
}
