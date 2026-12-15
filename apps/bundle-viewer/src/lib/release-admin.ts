import fs from "node:fs";
import { can, type SignedIn } from "@okfmono/okf-accounts/roles";
import { pluginOrigin } from "@okfmono/okf-next/plugins-route";
import { reviewReleases, type ReleaseReview } from "@okfmono/okf-plugins/releases";
import { sha256 } from "@okfmono/okf-plugins/export";
import { loadPlugins } from "./plugins";
import { extensionActive } from "./extensions";
import { FALLBACK_URL } from "./instance";
import {
  changeRelease,
  releaseFile,
  releaseView,
  withReleases,
  type Change,
} from "./release-store";

/**
 * The origin of every address of a release: `OKF_URL`, which is HTTPS or
 * this computer. Without it the development server's address applies,
 * outside production only.
 */
export const releaseBase = () => pluginOrigin(new URL(FALLBACK_URL).host);

/** The origin while the viewer offers plugins, otherwise nothing. */
export function releaseOrigin() {
  return extensionActive("skills") ? releaseBase() : null;
}

export function approvalToken(r: Extract<ReleaseReview, { ok: true }>) {
  return sha256(
    Buffer.from(
      JSON.stringify([r.id, r.version, r.fingerprint, r.plugin.sha256, r.marketplace.sha256]),
    ),
  );
}

function snapshot() {
  if (!fs.existsSync(releaseFile())) return withReleases(":memory:", true, releaseView);
  return withReleases(releaseFile(), false, (db) => db.transaction(() => releaseView(db))());
}
export async function reviewPage(base: string) {
  const loaded = await loadPlugins();
  const view = snapshot();
  const market = view.market ?? loaded?.marketplace;
  const reviews =
    market && loaded ? reviewReleases(loaded.bundles, market, { base }, view.versions) : [];
  return { view, market, reviews };
}

export async function applyReview(who: SignedIn | null, origin: string | null, data: FormData) {
  const base = releaseOrigin();
  if (!who || who.via !== "session" || !can(who.role, "extensions") || !base || origin !== base)
    return false;
  const field = (key: string) => String(data.get(key) ?? "");
  const kind = field("kind");
  const id = field("id");
  if (!/^\d+$/.test(field("revision"))) return false;
  const revision = Number(field("revision"));
  let change: Change;
  switch (kind) {
    case "approve": {
      // Regenerate on the server. Never accept archive bytes or metadata from a form.
      const { market, reviews } = await reviewPage(base);
      const review = reviews.find((r) => r.id === id);
      if (!market || !review?.ok || approvalToken(review) !== field("token")) return false;
      change = { kind, market, review };
      break;
    }
    case "withdraw":
      change = { kind, id };
      break;
    case "rollback":
    case "block":
      change = { kind, id, version: field("version") };
      break;
    case "rename":
    case "deprecate":
      change = { kind, id, successor: field("successor") };
      break;
    case "removal-policy":
      change = { kind, force: field("force") === "1" };
      break;
    default:
      return false;
  }
  if (releaseOrigin() !== base) return false;
  withReleases(releaseFile(), true, (db) => changeRelease(db, who.id, base, revision, change));
  return true;
}
