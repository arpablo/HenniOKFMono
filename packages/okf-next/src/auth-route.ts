import { auth } from "@okfmono/okf-accounts/users";

/**
 * The routes of the library of the accounts for the App Router
 * (`app/api/auth/[...all]/route.ts`): signing in and out, the session, the
 * password, passkeys. `prepare` runs before each request, so that the
 * application can make sure its accounts are configured.
 */
export function authRoute(prepare?: () => Promise<unknown>) {
  const serve = async (request: Request) => {
    await prepare?.();
    return (await auth()).handler(request);
  };
  return { GET: serve, POST: serve };
}
