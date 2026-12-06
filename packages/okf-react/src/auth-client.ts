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
  plugins: [usernameClient(), adminClient(), passkeyClient()],
});
