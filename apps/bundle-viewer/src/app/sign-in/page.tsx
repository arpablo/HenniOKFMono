import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesktop } from "@okfmono/okf-next/instance";
import { SignInPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { PlayArt } from "../../components/play-art";
import { getTexts } from "../../i18n/server";
import { ensureInstance } from "../../lib/instance";
import { createFirstAdmin } from "../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.signIn.title);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Signing in; while there is no account, the first admin with the setup token. */
export default async function Page({ searchParams }: Props) {
  // The desktop application has an owner, who never signs in.
  if (isDesktop()) notFound();
  await ensureInstance();
  const { t } = await getTexts();
  // Under Playground an illustration stands beside the form.
  return (
    <div className="okf-play-auth">
      <PlayArt name="sign-in" />
      <SignInPage searchParams={searchParams} firstAdmin={createFirstAdmin} t={t} />
    </div>
  );
}
