import type { Metadata } from "next";
import { CustomizeStylePage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../../../i18n/server";
import { ensureInstance } from "../../../../lib/instance";
import { shellDefaults } from "../../../../lib/shell";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.styles.editor);
}

/** The editor of custom style variants; only for the admin. */
export default async function Page() {
  await ensureInstance();
  const { locale, t } = await getTexts();
  return <CustomizeStylePage shell={await shellDefaults(locale)} locale={locale} t={t} />;
}
