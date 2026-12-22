import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { openAccounts } from "./accounts.ts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Team Wiki", template: "%s, Team Wiki" },
};

export default async function Layout({ children }: { children: ReactNode }) {
  await openAccounts();
  const who = await currentVisitor();
  return (
    <html lang="en">
      <body>
        <header className="okf-shell-header sticky top-0 z-40 border-b border-okf-line bg-okf-canvas">
          <div className="mx-auto flex max-w-okf-page flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4">
            <Link
              href="/"
              className="shrink-0 font-okf-display text-xl font-semibold text-okf-ink"
            >
              Team Wiki
            </Link>
            {who ? (
              <>
                <form action="/search" className="w-full max-w-sm max-sm:order-last sm:mr-auto">
                  <input
                    name="q"
                    type="search"
                    aria-label="Search all pages"
                    placeholder="Search all pages"
                    className="okf-input"
                  />
                </form>
                <nav aria-label="Wiki" className="ml-auto flex flex-wrap gap-x-6 text-okf-ink">
                  <Link href="/comments">Comments</Link>
                  {can(who.role, "moderate") && <Link href="/proposals">Proposals</Link>}
                  {can(who.role, "users") && <Link href="/users">Users</Link>}
                  <Link href="/account">{who.name}</Link>
                </nav>
              </>
            ) : (
              <Link href="/sign-in" className="ml-auto text-okf-ink">
                Sign in
              </Link>
            )}
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
