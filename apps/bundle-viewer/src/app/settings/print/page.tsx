import type { Metadata } from "next";
import Link from "next/link";
import { isDesktop } from "@okfmono/okf-next/instance";
import { pageRequires } from "@okfmono/okf-next/session";
import { NotConfiguredNotice } from "../../../components/notices";
import { PrintLayoutForm } from "../../../components/print-layout-form";
import { getTexts } from "../../../i18n/server";
import { PRINT_LAYOUT_PATH, VIEWER_PATH } from "../../../lib/addresses";
import { featureActive } from "../../../lib/extensions";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { readPrintDefault } from "../../../lib/print-default";
import {
  DEFAULT_PRINT_LAYOUT,
  readPrintLayout,
  writePrintLayout,
} from "../../../lib/print-layout";
import { setPrintLayoutAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.printSettings.title };
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * The layout every map starts with as a PDF, for the admin. The print view
 * leads here with the layout it shows in the address: it fills the fields, and
 * nothing counts before the admin saves it. In the desktop application the one
 * person does so without signing in.
 */
export default async function PrintLayoutPage({ searchParams }: Props) {
  await ensureInstance();
  if (!isDesktop()) await pageRequires("extensions", PRINT_LAYOUT_PATH);
  const { t, locale } = await getTexts();
  const P = t.printSettings;
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const query = await searchParams;
  const saved = readPrintDefault(loaded.library.config);
  const asked = new URLSearchParams(
    Object.entries(query).flatMap(([name, value]) =>
      [value ?? []].flat().map((v) => [name, v]),
    ),
  );
  const layout = readPrintLayout(asked, saved);
  const text = String(writePrintLayout(layout));
  const isSaved = text === String(writePrintLayout(saved));
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{P.title}</h1>
      <p className="okf-muted">{P.text}</p>
      {!featureActive("pdf") ? (
        <p className="mt-6">
          {P.off}{" "}
          <Link href={VIEWER_PATH} className="okf-link">
            {t.viewerSettings.title}
          </Link>
        </p>
      ) : (
        <>
          {(query.saved === "1" || query.reset === "1") && (
            <p role="status" className="mt-6 text-okf-ink" data-print-saved>
              {query.saved === "1" ? P.saved : P.resetDone}
            </p>
          )}
          {query.error === "1" && (
            <p role="alert" className="mt-6 text-okf-error">
              {P.error}
            </p>
          )}
          {!isSaved && (
            <p role="status" className="mt-6 text-okf-ink" data-print-proposed>
              {P.proposed}
            </p>
          )}
          <PrintLayoutForm
            // A saved layout replaces what stands in the fields.
            key={text}
            layout={layout}
            resettable={
              String(writePrintLayout(saved)) !== String(writePrintLayout(DEFAULT_PRINT_LAYOUT))
            }
            action={setPrintLayoutAction}
            locale={locale}
            t={{ ...t.print, ...P }}
          />
        </>
      )}
    </section>
  );
}
