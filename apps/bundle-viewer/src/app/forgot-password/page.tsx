import type { Metadata } from "next";
import { ForgotPasswordPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { AuthStage } from "../../components/auth-stage";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.reset.title);
}

/** A forgotten password: a link to the e-mail address of the account. */
export default async function Page() {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <AuthStage>
      <ForgotPasswordPage t={t} />
    </AuthStage>
  );
}
