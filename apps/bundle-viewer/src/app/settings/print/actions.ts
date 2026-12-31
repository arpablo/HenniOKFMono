"use server";

import { redirect } from "next/navigation";
import { can } from "@okfmono/okf-accounts/roles";
import { currentVisitor } from "@okfmono/okf-next/session";
import { PRINT_LAYOUT_PATH } from "../../../lib/addresses";
import { readConfig } from "../../../lib/config";
import { ensureInstance } from "../../../lib/instance";
import { setPrintDefault } from "../../../lib/print-default";
import { readPrintLayout } from "../../../lib/print-layout";

/**
 * What the admin does on `/settings/print`: the layout every map starts with
 * as a PDF, or back to that of the viewer. Only `print.json` of the data
 * directory is written. The action checks itself that the admin triggers it; a
 * request of anyone else changes nothing.
 */
export async function setPrintLayoutAction(data: FormData): Promise<void> {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !can(who.role, "extensions")) return;
  const reset = data.get("reset") !== null;
  const values = [...data].filter((e): e is [string, string] => typeof e[1] === "string");
  let saved = true;
  try {
    setPrintDefault(readConfig(), reset ? null : readPrintLayout(new URLSearchParams(values)));
  } catch (error) {
    saved = false;
    console.error("PDF layout:", error instanceof Error ? error.message : error);
  }
  redirect(`${PRINT_LAYOUT_PATH}?${!saved ? "error" : reset ? "reset" : "saved"}=1`);
}
