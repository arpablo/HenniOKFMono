import type { Metadata } from "next";
import { headers } from "next/headers";
import { AgentTokensPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { ACCOUNT_PATHS } from "@okfmono/okf-next/paths";
import { getTexts } from "../../../../i18n/server";
import { ensureInstance } from "../../../../lib/instance";
import { issueToken, revokeToken } from "../../../account-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.accounts.tokensLink);
}

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** The address of the MCP endpoint as the request reached this server. */
async function endpoint(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "http";
  return host ? `${proto}://${host}${ACCOUNT_PATHS.mcp}` : ACCOUNT_PATHS.mcp;
}

export default async function Page({ params, searchParams }: Props) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  return (
    <AgentTokensPage
      params={params}
      searchParams={searchParams}
      actions={{ issue: issueToken, revoke: revokeToken }}
      endpoint={await endpoint()}
      locale={locale}
      t={t}
    />
  );
}
