import type { Metadata } from "next";
import { SignUpPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { AuthStage } from "../../components/auth-stage";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.signUp.title);
}

/** Signing up, while `OKF_SIGN_UP` allows it. */
export default async function Page() {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <AuthStage>
      <SignUpPage t={t} />
    </AuthStage>
  );
}
