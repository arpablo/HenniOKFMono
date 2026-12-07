import Link from "next/link";
import { getTexts } from "../i18n/server";

export default async function NotFound() {
  const { t } = await getTexts();
  return (
    <section className="mx-auto max-w-prose px-4 py-16">
      <h1 className="text-3xl font-medium">{t.app.notFound}</h1>
      <p className="mt-6">
        <Link href="/" className="text-okf-accent underline">
          {t.app.toStart}
        </Link>
      </p>
    </section>
  );
}
