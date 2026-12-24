import Link from "next/link";
import { LayoutImage } from "../components/layout-image";
import { getTexts } from "../i18n/server";

export default async function NotFound() {
  const { t } = await getTexts();
  return (
    <section className="okf-play-empty mx-auto max-w-prose px-4 py-16">
      <LayoutImage place="not-found" />
      <h1 className="text-3xl font-medium">{t.app.notFound}</h1>
      <p className="mt-6">
        <Link href="/" className="text-okf-accent underline">
          {t.app.toStart}
        </Link>
      </p>
    </section>
  );
}
