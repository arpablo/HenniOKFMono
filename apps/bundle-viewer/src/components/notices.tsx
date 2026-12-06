import Link from "next/link";
import type { Texts } from "../i18n/en";

/** The page when `OKF_BUNDLE` is not set. */
export function NotConfiguredNotice({ t }: { t: Texts }) {
  return (
    <section className="mx-auto max-w-prose px-4 py-16" role="alert">
      <h1 className="text-3xl font-medium">{t.setup.title}</h1>
      <p className="mt-4">{t.setup.text}</p>
    </section>
  );
}

/** The page when the configured path holds no readable bundle. */
export function UnreadableNotice({ t }: { t: Texts }) {
  return (
    <section className="mx-auto max-w-prose px-4 py-16" role="alert">
      <h1 className="text-3xl font-medium">{t.setup.unreadableTitle}</h1>
      <p className="mt-4">{t.setup.unreadableText}</p>
      <p className="mt-4">
        <Link href="/about" className="text-okf-accent underline">
          {t.app.about}
        </Link>
      </p>
    </section>
  );
}
