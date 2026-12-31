import fs from "node:fs";

/**
 * The cookies of the viewer, kept by the main process. The window talks to
 * the viewer over the protocol `okf-viewer`, where Chromium keeps no
 * cookies, so the bridge stores what the viewer sets and sends it back with
 * every request. The viewer sets only a few cookies of its own (language,
 * the view of embeds, the personal style, the first visit); none is read
 * by scripts in the page. The print view writes one of its own, `okf-print`,
 * through the preload script. Path and domain do not matter: there is one
 * origin. The jar lives in one JSON file, written after each change.
 */
export class CookieJar {
  private readonly values = new Map<string, { value: string; expires: number | null }>();

  constructor(private readonly file: string | null = null) {
    if (!file) return;
    try {
      const saved = JSON.parse(fs.readFileSync(file, "utf8")) as Record<
        string,
        { value: string; expires: number | null }
      >;
      for (const [name, entry] of Object.entries(saved)) this.values.set(name, entry);
    } catch {
      // No jar yet, or one that cannot be read: start empty.
    }
  }

  /** The value of one cookie, or null when it is not there or has expired. */
  get(name: string, now = Date.now()): string | null {
    const entry = this.values.get(name);
    if (!entry || (entry.expires !== null && entry.expires <= now)) return null;
    return entry.value;
  }

  /** The value of the header `Cookie`, or null when there is nothing to send. */
  header(now = Date.now()): string | null {
    const pairs: string[] = [];
    for (const [name, { value, expires }] of this.values) {
      if (expires !== null && expires <= now) continue;
      pairs.push(`${name}=${value}`);
    }
    return pairs.length ? pairs.join("; ") : null;
  }

  /** Takes the headers `Set-Cookie` of an answer. */
  take(setCookies: readonly string[], now = Date.now()): void {
    if (!setCookies.length) return;
    for (const line of setCookies) {
      const [pair, ...attributes] = line.split(";");
      const at = pair.indexOf("=");
      if (at <= 0) continue;
      const name = pair.slice(0, at).trim();
      const value = pair.slice(at + 1).trim();
      let expires: number | null = null;
      for (const attribute of attributes) {
        const [key, raw = ""] = attribute.split("=");
        const k = key.trim().toLowerCase();
        if (k === "max-age") {
          const seconds = Number.parseInt(raw.trim(), 10);
          if (Number.isFinite(seconds)) expires = now + seconds * 1000;
        } else if (k === "expires" && expires === null) {
          const date = Date.parse(raw.trim());
          if (Number.isFinite(date)) expires = date;
        }
      }
      if (expires !== null && expires <= now) this.values.delete(name);
      else this.values.set(name, { value, expires });
    }
    this.save();
  }

  private save(): void {
    if (!this.file) return;
    const draft = `${this.file}.new`;
    fs.writeFileSync(draft, JSON.stringify(Object.fromEntries(this.values), null, 2));
    fs.renameSync(draft, this.file);
  }
}
