import Link from "next/link";
import { attentionPages, countSentence } from "./library.ts";

// The index changes with every sync, so the page is made anew for every request.
export const dynamic = "force-dynamic";

export default function Home() {
  const pages = attentionPages(new Date());
  return (
    <main className="mx-auto max-w-okf-prose px-6 py-12">
      <h1 className="text-4xl font-medium">Pages that need attention</h1>
      <p className="mt-4 text-lg">
        {pages ? (
          countSentence(pages.length)
        ) : (
          <>
            There is no list yet. Run <code>node app.ts sync</code> and reload the page.
          </>
        )}
      </p>
      {pages && pages.length > 0 && (
        <ul className="mt-8 divide-y divide-okf-line border-y border-okf-line">
          {pages.map((page) => (
            <li key={page.file} className="py-5">
              <Link href={page.href} className="okf-link text-xl font-medium">
                {page.title}
              </Link>
              <ul className="mt-2 flex flex-wrap gap-2">
                {page.reasons.map((reason) => (
                  <li key={reason} className="okf-badge okf-badge--status">
                    {reason}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm wrap-anywhere text-okf-muted">
                {page.bundle}, {page.file}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
