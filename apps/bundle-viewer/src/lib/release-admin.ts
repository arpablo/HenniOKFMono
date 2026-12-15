import fs from "node:fs";
import { pluginsOf, type Plugin } from "@okfmono/okf-plugins/plugins";
import { can, type SignedIn } from "@okfmono/okf-accounts/roles";
import { pluginOrigin } from "@okfmono/okf-next/plugins-route";
import { reviewReleases, type ReleaseReview } from "@okfmono/okf-plugins/releases";
import { sha256 } from "@okfmono/okf-plugins/export";
import { readSoon } from "./library";
import { loadPlugins } from "./plugins";
import { extensionActive } from "./extensions";
import {
  changeRelease,
  importReleases,
  ReleaseConflict,
  releaseFile,
  releaseMode,
  releaseView,
  withReleases,
  type Change,
} from "./release-store";

export function releaseOrigin(preview = false) {
  const base = pluginOrigin(null);
  const mode = releaseMode();
  return (mode === "managed" || (preview && mode === "legacy")) &&
    extensionActive("skills") &&
    base?.startsWith("https://")
    ? base
    : null;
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
  const managed = releaseMode() === "managed";
  if (!loaded || !market || view.revision !== 0)
    return { view, market, reviews, managed, migration: null };
  // Legacy discovery suffixes duplicate names. Never assign one of those addresses
  // to a different source, even if a candidate now has that exact name.
  const source = (p: Plugin) => p.bundle + "/" + (p.page?.file ?? "index.md");
  const live = pluginsOf(loaded.bundles);
  const approved = reviews
    .filter((r) => r.ok)
    .filter((r) => live.some((p) => p.name === r.id && source(p) === source(r.definition)));
  const inventory = live.map((p) => ({
    id: p.name,
    version: p.version,
    source: source(p),
    dependencies: [
      ...new Set(
        p.skills.flatMap((s) => [s, ...s.references].map((f) => f.bundle + "/" + f.file)),
      ),
    ],
    eligible: approved.some((r) => r.id === p.name),
  }));
  let problem: "incomplete" | "capacity" | null = loaded.incomplete ? "incomplete" : null;
  if (!problem && approved.length) {
    try {
      withReleases(":memory:", true, (db) =>
        importReleases(db, "preview", base, market, approved),
      );
    } catch (error) {
      if (!(error instanceof ReleaseConflict)) throw error;
      problem = "capacity";
    }
  }
  const token =
    problem || !approved.length
      ? null
      : sha256(
          Buffer.from(
            JSON.stringify([
              base,
              market,
              inventory,
              approved.map(approvalToken),
              reviews.filter((r) => !r.ok),
            ]),
          ),
        );
  return { view, market, reviews, managed, migration: { inventory, approved, token, problem } };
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
    case "migrate": {
      if (revision !== 0 || field("backup") !== "confirmed") return false;
      readSoon();
      const { market, migration } = await reviewPage(base);
      if (
        !market ||
        !migration?.token ||
        migration.token !== field("token") ||
        releaseOrigin() !== base
      )
        return false;
      withReleases(releaseFile(), true, (db) =>
        importReleases(db, who.id, base, market, migration.approved),
      );
      return true;
    }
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
