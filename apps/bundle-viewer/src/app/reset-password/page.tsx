import type { Metadata } from "next";
import { ResetPasswordPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { AuthStage } from "../../components/auth-stage";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return accountsMetadata(t.accounts.reset.newTitle);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The new password from the link of the message. */
export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { t } = await getTexts();
  return (
    <AuthStage>
      <ResetPasswordPage searchParams={searchParams} t={t} />
    </AuthStage>
  );
}
