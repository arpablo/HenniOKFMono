"use server";

import { asRequest } from "@okfmono/okf-next/bundle-visibility";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mapByRoute } from "@okfmono/okf-index/maps";
import { currentVisitor } from "@okfmono/okf-next/session";
import { ensureInstance } from "../../lib/instance";
import { loadLibrary } from "../../lib/load";
import { featureKey, readFeatured, setFeatured } from "../../lib/featured";
import { bundleAddress } from "../../lib/addresses";

export async function chooseFeatured(data: FormData) {
  await ensureInstance();
  if ((await currentVisitor())?.role !== "admin") return;
  const loaded = await asRequest(() => loadLibrary());
  const key = data.get("bundle");
  let saved = false;
  if (loaded.state === "ready" && typeof key === "string") {
    const current = readFeatured(loaded.library);
    if ((current ? featureKey(current.bundle, current.map) : "") === data.get("previous")) {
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

/**
 * Features a bundle, or the map at a route of it, on the home page from its
 * start page, or takes it off if it is featured.
 */
export async function toggleFeatured(slug: string, on: boolean, route?: string) {
  if (typeof slug !== "string" || typeof on !== "boolean") return false;
  if (route !== undefined && typeof route !== "string") return false;
  await ensureInstance();
  if ((await currentVisitor())?.role !== "admin") return false;
  const loaded = await asRequest(() => loadLibrary());
  if (loaded.state !== "ready") return false;
  const bundle = loaded.library.bundles.find((b) => b.state === "ok" && b.slug === slug);
  if (!bundle) return false;
  const map = route === undefined ? null : mapByRoute(slug, route);
  if (route !== undefined && !map) return false;
  const key = featureKey(bundle, map);
  const current = readFeatured(loaded.library);
  // Taking off what is no longer featured must not clear another choice.
  const other = !current || featureKey(current.bundle, current.map) !== key;
  let saved = !on && other;
  try {
    if (!saved) saved = setFeatured(loaded.library, on ? key : "");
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
