import { redirect } from "next/navigation";
import { setUpInstance } from "@okfmono/okf-next/instance";
import { signInPath } from "@okfmono/okf-next/paths";
import { currentVisitor } from "@okfmono/okf-next/session";

/** Opens the accounts and the comments in `.data/users`; once per process. */
export const openAccounts = () =>
  setUpInstance({
    dataDirectory: ".data",
    appName: "Team Wiki",
    fallbackUrl: "http://localhost:3000",
  });

/** The account that calls the page. A guest goes to sign in and comes back to `path`. */
export async function member(path: string) {
  await openAccounts();
  return (await currentVisitor()) ?? redirect(signInPath(path));
}
