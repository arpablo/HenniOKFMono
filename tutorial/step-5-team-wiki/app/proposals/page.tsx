import Link from "next/link";
import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import { OWN_BUNDLE, compare, listProposals } from "../../src/proposals.ts";
import { member } from "../accounts.ts";
import { bundleView, getBundle, pageByRoute, pageHref } from "../library.ts";
import { decide } from "./actions.ts";

export const metadata = { title: "Proposals" };

type Props = { searchParams: Promise<{ problem?: string | string[] }> };

const LOOK = {
  same: { mark: " ", name: "", className: "" },
  removed: { mark: "-", name: "removed: ", className: "bg-red-100 text-red-900" },
  added: { mark: "+", name: "added: ", className: "bg-okf-accent-soft text-okf-ink" },
};

/** The new texts the agents propose, each with its difference; only for an admin. */
export default async function Page({ searchParams }: Props) {
  const { problem } = await searchParams;
  const admin = await member("/proposals");
  if (!can(admin.role, "moderate")) redirect("/");
  const proposals = listProposals();
  const bundle = getBundle(OWN_BUNDLE);

  return (
    <main className="mx-auto max-w-okf-page px-6 py-12">
      <h1 className="text-4xl font-medium">Proposals</h1>
      {typeof problem === "string" && (
        <p className="okf-notice mt-6" data-kind="error" role="alert">
          {problem}
        </p>
      )}
      {proposals.length === 0 && <p className="mt-6">No proposal is waiting.</p>}
      {proposals.map((proposal) => {
        const page = bundle && pageByRoute(OWN_BUNDLE, proposal.route);
        const href = page ? pageHref(bundleView(bundle), page.file) : null;
        return (
          <article
            key={proposal.id}
            className="mt-10 rounded-okf-lg border border-okf-line p-6"
          >
            <h2 className="text-2xl font-medium">
              {href ? <Link href={href}>{proposal.title}</Link> : proposal.title}
            </h2>
            <p className="mt-2">{proposal.reason}</p>
            <p className="mt-1 text-sm text-okf-muted">Proposed by {proposal.agent}</p>
            <pre className="mt-5 overflow-x-auto rounded-okf-lg bg-okf-surface py-3 text-sm whitespace-pre-wrap">
              {compare(proposal.before, proposal.after).map((line, n) => (
                <span key={n} className={`block px-4 ${LOOK[line.kind].className}`}>
                  <span aria-hidden="true">{LOOK[line.kind].mark} </span>
                  <span className="sr-only">{LOOK[line.kind].name}</span>
                  {line.text}
                </span>
              ))}
            </pre>
            <form action={decide} className="mt-5 flex gap-3">
              <input type="hidden" name="id" value={proposal.id} />
              <button name="decision" value="accept" className="okf-button okf-button--primary">
                Accept
              </button>
              <button name="decision" value="reject" className="okf-button">
                Reject
              </button>
            </form>
          </article>
        );
      })}
    </main>
  );
}
