import Link from "next/link";
import type { Texts } from "../i18n/en";
import { LayoutImage } from "./layout-image";

/** The page when neither `OKF_LIBRARY` nor `OKF_BUNDLE` is set. */
export function NotConfiguredNotice({ t }: { t: Texts }) {
  return (
    <section className="mx-auto max-w-prose px-4 py-16" role="alert">
      <h1 className="text-3xl font-medium">{t.setup.title}</h1>
      <p className="mt-4">{t.setup.text}</p>
    </section>
  );
}

/** The start page when no source gave a bundle. */
export function EmptyNotice({ t }: { t: Texts }) {
  return (
    <div
      className="okf-play-empty mt-8 rounded-okf border border-okf-line px-5 py-4"
      role="status"
    >
      <LayoutImage place="empty" loading="lazy" />
      <h2 className="text-xl font-medium">{t.setup.emptyTitle}</h2>
      <p className="mt-2">{t.setup.emptyText}</p>
      <p className="mt-2">
        <Link href="/about" className="text-okf-accent underline">
          {t.app.about}
        </Link>
      </p>
    </div>
  );
}
