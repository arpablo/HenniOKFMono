"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ensureInstance } from "../../lib/instance";
import { loadLibrary } from "../../lib/load";
import { featuredBundle, featureKey, setFeatured } from "../../lib/featured";

export async function chooseFeatured(data: FormData) {
  await ensureInstance();
  if ((await currentVisitor())?.role !== "admin") return;
  const loaded = await loadLibrary();
  const key = data.get("bundle");
  let saved = false;
  if (loaded.state === "ready" && typeof key === "string") {
    const current = featuredBundle(loaded.library);
    if ((current ? featureKey(current) : "") === data.get("previous")) {
      try {
        saved = setFeatured(loaded.library, key);
      } catch {
        console.error("Could not save the featured bundle");
      }
    }
  }
  if (!saved) redirect("/settings?featureError=1#featured");
  revalidatePath("/");
  revalidatePath("/settings");
  redirect("/");
}
