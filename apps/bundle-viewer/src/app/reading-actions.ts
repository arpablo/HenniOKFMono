"use server";

import { revalidatePath } from "next/cache";
import { reader, recordPage } from "../lib/reading-list";

export async function bookmark(bundle: string, route: string, save: boolean) {
  if (typeof save !== "boolean") return false;
  const done = await recordPage(bundle, route, save ? "saved" : "remove");
  if (done) revalidatePath("/favorites");
  return done;
}

export async function visited(bundle: string, route: string) {
  await recordPage(bundle, route, "recent");
}

export async function manageReading(
  action: "enable" | "pause" | "clear" | "remove",
  id: number | null,
) {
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
    case "remove":
      if (Number.isSafeInteger(id))
        db.prepare("DELETE FROM reading_entry WHERE account=? AND kind='saved' AND id=?").run(
          account,
          id,
        );
      break;
  }
  revalidatePath("/favorites");
}
