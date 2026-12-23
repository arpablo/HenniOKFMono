import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Review List", template: "%s, Review List" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="okf-shell-header sticky top-0 z-40 border-b border-okf-line bg-okf-canvas">
          <div className="mx-auto max-w-okf-page px-6 py-4">
            <Link href="/" className="font-okf-display text-xl font-semibold text-okf-ink">
              Review List
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
