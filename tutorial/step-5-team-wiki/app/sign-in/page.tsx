import { SignInPage } from "@okfmono/okf-next/pages";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { createFirstAdmin } from "../account-actions.ts";
import { openAccounts } from "../accounts.ts";

export const metadata = { title: "Sign in" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  await openAccounts();
  return <SignInPage searchParams={searchParams} firstAdmin={createFirstAdmin} t={okfEn} />;
}
