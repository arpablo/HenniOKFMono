import Link from "next/link";
import { bundleView, listBundles, mediaView, startHref } from "./library.ts";

// The index changes with every sync, so the page is made anew for every request.
export const dynamic = "force-dynamic";

export default function Home() {
  const bundles = listBundles();
  return (
    <main className="mx-auto max-w-okf-page px-6 py-12">
      <h1 className="text-4xl font-medium">What do you want to look up?</h1>
      {bundles.length === 0 && (
        <p className="mt-6">
          There is no index yet. Run <code>node wiki.ts sync</code> and reload the page.
        </p>
      )}
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((bundle) => {
          const cover = bundle.cover ? mediaView(bundleView(bundle), bundle.cover) : null;
          return (
            <li key={bundle.slug}>
              <Link
                href={startHref(bundle)}
                className="flex h-full flex-col overflow-hidden rounded-okf-lg border border-okf-line bg-okf-surface hover:border-okf-accent"
              >
                {cover && <img src={cover.href} alt="" className="h-40 w-full object-cover" />}
                <span className="flex flex-1 flex-col gap-2 p-5">
                  <span
                    className={`font-okf-display text-okf-ink ${cover ? "text-lg font-semibold" : "text-4xl font-medium"}`}
                  >
                    {bundle.title}
                  </span>
                  <span className={`line-clamp-3 ${cover ? "text-sm" : "text-lg"}`}>
                    {bundle.description}
                  </span>
                  <span className="mt-auto pt-2 text-sm text-okf-muted">
                    {bundle.concepts} pages
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
