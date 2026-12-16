"use server";

import { asRequest } from "@okfmono/okf-next/bundle-visibility";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ensureInstance } from "../../lib/instance";
import { loadLibrary } from "../../lib/load";
import { featuredBundle, featureKey, setFeatured } from "../../lib/featured";
import { bundleAddress } from "../../lib/addresses";

export async function chooseFeatured(data: FormData) {
  await ensureInstance();
  if ((await currentVisitor())?.role !== "admin") return;
  const loaded = await asRequest(() => loadLibrary());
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

/** Features a bundle on the home page from its start page, or takes it off if it is featured. */
export async function toggleFeatured(slug: string, on: boolean) {
  if (typeof slug !== "string" || typeof on !== "boolean") return false;
  await ensureInstance();
  if ((await currentVisitor())?.role !== "admin") return false;
  const loaded = await asRequest(() => loadLibrary());
  if (loaded.state !== "ready") return false;
  const bundle = loaded.library.bundles.find((b) => b.state === "ok" && b.slug === slug);
  if (!bundle) return false;
  const current = featuredBundle(loaded.library);
  // Taking off a bundle that is no longer featured must not clear another one.
  if (!on && current?.slug !== slug) return true;
  let saved = false;
  try {
    saved = setFeatured(loaded.library, on ? featureKey(bundle) : "");
  } catch {
    console.error("Could not save the featured bundle");
  }
  if (saved) {
    revalidatePath("/");
    revalidatePath("/settings");
    revalidatePath(bundleAddress(slug));
  }
  return saved;
}
