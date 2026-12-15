"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ensureInstance } from "../../../lib/instance";
import { applyReview } from "../../../lib/release-admin";

export async function editRelease(data: FormData) {
  await ensureInstance();
  let saved = false;
  try {
    saved = await applyReview(await currentVisitor(), (await headers()).get("origin"), data);
  } catch (error) {
    console.error("Plugin release:", error instanceof Error ? error.name : "failed");
  }
  if (saved) revalidatePath("/plugins");
  redirect("/settings/plugins?result=" + (saved ? "saved" : "failed"));
}
