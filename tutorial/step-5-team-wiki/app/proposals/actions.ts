"use server";

import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import { changeComment } from "@okfmono/okf-comments/comments";
import { syncLibrary } from "../../src/library.ts";
import { applyProposal, findProposal, removeProposal } from "../../src/proposals.ts";
import { member } from "../accounts.ts";
import "../library.ts";

/** Accepts or rejects a proposal, answers the comment it came from and archives it. */
export async function decide(data: FormData) {
  const admin = await member("/proposals");
  if (!can(admin.role, "moderate")) redirect("/");
  const proposal = findProposal(String(data.get("id")));
  if (!proposal) redirect("/proposals");

  const accepted = data.get("decision") === "accept";
  if (accepted) {
    try {
      applyProposal(proposal, admin.username);
    } catch (error) {
      redirect(`/proposals?problem=${encodeURIComponent((error as Error).message)}`);
    }
    await syncLibrary();
  }
  removeProposal(proposal.id);
  if (proposal.comment !== null) {
    const text = `${accepted ? "Accepted" : "Rejected"}: ${proposal.reason}`;
    // The comment may be archived or gone by now. The decision stands without it.
    await changeComment(admin, proposal.comment, { text }).catch(() => null);
    if (accepted) {
      await changeComment(admin, proposal.comment, { state: "archived" }).catch(() => null);
    }
  }
  redirect("/proposals");
}
