"use server";

import { asRequest } from "@okfmono/okf-next/bundle-visibility";
import { revalidatePath } from "next/cache";
import { reader, recordPage } from "../lib/reading-list";

// Only a page of a bundle the account sees is recorded.
export async function visited(bundle: string, route: string) {
  return await asRequest(() => recordPage(bundle, route));
}

// Never recreate a cleared entry or overwrite a later visit from another tab.
export async function rememberSection(id: number, section: string | null) {
  if (
    !Number.isSafeInteger(id) ||
    (section !== null &&
      (typeof section !== "string" || !/^[\p{L}\p{M}\p{N}_.-]{1,256}$/u.test(section)))
  )
    return;
  const owner = await reader();
  if (!owner) return;
  owner.db
    .prepare(
      `UPDATE reading_entry SET section=? WHERE id=? AND account=? AND kind='recent'
  AND EXISTS (SELECT 1 FROM reading_opt_in WHERE account=?)`,
    )
    .run(section, id, owner.account, owner.account);
}

export async function manageReading(action: "enable" | "pause" | "clear") {
  const owner = await reader();
  if (!owner) return;
  const { db, account } = owner;
  switch (action) {
    case "enable":
      db.prepare("INSERT OR IGNORE INTO reading_opt_in(account) VALUES(?)").run(account);
      break;
    case "pause":
      db.prepare("DELETE FROM reading_opt_in WHERE account=?").run(account);
      break;
    case "clear":
      db.prepare("DELETE FROM reading_entry WHERE account=? AND kind='recent'").run(account);
      break;
  }
  revalidatePath("/favorites");
}
