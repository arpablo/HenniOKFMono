import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Team Wiki", template: "%s, Team Wiki" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="okf-shell-header sticky top-0 z-40 border-b border-okf-line bg-okf-canvas">
          <div className="mx-auto flex max-w-okf-page items-center justify-between gap-6 px-6 py-4">
            <Link
              href="/"
              className="shrink-0 font-okf-display text-xl font-semibold text-okf-ink"
            >
              Team Wiki
            </Link>
            <form action="/search" className="w-full max-w-sm">
              <input
                name="q"
                type="search"
                aria-label="Search all pages"
                placeholder="Search all pages"
                className="okf-input"
              />
            </form>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
