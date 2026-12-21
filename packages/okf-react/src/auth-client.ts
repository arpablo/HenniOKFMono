"use client";

import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * The browser's access to the accounts (Better Auth): sign in with username
 * or passkey, password, passkeys, sign out. The address is that of the page
 * itself; the application serves the library at `/api/auth`.
 */
export const authClient = createAuthClient({
  baseURL: webOrigin(),
  plugins: [usernameClient(), adminClient(), passkeyClient()],
});

/**
 * The address of the page, which Better Auth takes by default, or a
 * stand-in where the page is not served over http: the desktop application
 * shows the pages on a scheme of its own, which the library refuses as an
 * address. There the owner never signs in, so the client is not used.
 */
function webOrigin(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return /^https?:$/.test(window.location.protocol) ? undefined : "http://localhost";
}
