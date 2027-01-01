import { can } from "@okfmono/okf-accounts/roles";
import { isDesktop } from "@okfmono/okf-next/instance";
import { currentVisitor } from "@okfmono/okf-next/session";

/**
 * Whether the visitor may change how the viewer works: the admin, or on the
 * desktop the one person, who never signs in.
 */
export async function changesTheViewer(): Promise<boolean> {
  if (isDesktop()) return true;
  const who = await currentVisitor();
  return !!who && can(who.role, "extensions");
}
