import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesktop } from "@okfmono/okf-next/instance";
import { SignUpPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.signUp.title);
}

/** Signing up, while `OKF_SIGN_UP` allows it. */
export default async function Page() {
  // The desktop application has an owner, who never signs in.
  if (isDesktop()) notFound();
  await ensureInstance();
  const { t } = await getTexts();
  return <SignUpPage t={t} />;
}
