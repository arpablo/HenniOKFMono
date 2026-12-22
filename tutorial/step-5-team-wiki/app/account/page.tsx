import { AccountPage } from "@okfmono/okf-next/pages";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { openAccounts } from "../accounts.ts";

export const metadata = { title: "Your account" };

export default async function Page() {
  await openAccounts();
  return <AccountPage locale="en" t={okfEn} />;
}
