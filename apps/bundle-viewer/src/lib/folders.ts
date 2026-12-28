import { SLUG, slugify } from "@okfmono/okf/slug";

/**
 * The folders of the library, as the library file names them. A folder has
 * an id (a slug, its address), a name, optionally a description, a
 * parent, a cover image and a layout, and the slugs of the bundles in it. Folders only order: a bundle
 * may stand in any number of them or in none, and stays the same bundle.
 * At most three levels and `FOLDER_LIMITS.count` folders. A faulty folder
 * is left out with the reason, and so is everything below it.
 */

export const FOLDER_LIMITS = {
  count: 200,
  name: 60,
  description: 240,
  depth: 3,
  id: 40,
  image: 1000,
  layout: 60,
} as const;

export type Folder = {
  id: string;
  name: string;
  /** One line below the name; without it a tile names what is inside. */
  description?: string;
  parent: string | null;
  /** The cover image, a path relative to the library file, or null. */
  image: string | null;
  /**
   * The layout of its page and its bundles, the identifier of a style
   * variant; one that does not exist (any more) counts as none.
   */
  layout?: string;
  /** The slugs of the bundles in the folder, as written. */
  bundles: string[];
};

/** A folder on a circle of parents. */
const CIRCLE = "circle";

const FIELDS = ["id", "name", "description", "parent", "image", "layout", "bundles"];

type Checked = { ok: true; folder: Folder } | { ok: false; reason: string };

function checkOne(input: unknown): Checked {
  const fail = (reason: string): Checked => ({ ok: false, reason });
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return fail("A folder is an object.");
  }
  const raw = input as Record<string, unknown>;
  if (raw.folders !== undefined) return fail("folders: a list of folders.");
  const unknown = Object.keys(raw).find((k) => !FIELDS.includes(k));
  if (unknown) return fail(`${unknown}: no field of a folder.`);
  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  if (!id || id.length > FOLDER_LIMITS.id || !SLUG.test(id)) {
    return fail(
      `id: lowercase letters, digits and hyphens, at most ${FOLDER_LIMITS.id} characters.`,
    );
  }
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name || name.length > FOLDER_LIMITS.name || /[\r\n]/.test(name)) {
    return fail(`name: 1 to ${FOLDER_LIMITS.name} characters on one line.`);
  }
  const description = raw.description ?? "";
  if (
    typeof description !== "string" ||
    description.trim().length > FOLDER_LIMITS.description ||
    /[\r\n]/.test(description.trim())
  ) {
    return fail(`description: up to ${FOLDER_LIMITS.description} characters on one line.`);
  }
  const parent = raw.parent === undefined || raw.parent === null ? "" : raw.parent;
  if (typeof parent !== "string") return fail("parent: the id of another folder.");
  const image = raw.image === undefined || raw.image === null ? "" : raw.image;
  if (
    typeof image !== "string" ||
    image.length > FOLDER_LIMITS.image ||
    image.includes("\0") ||
    !/\.(jpe?g|png|webp)$/i.test(image.trim() || "x.png")
  ) {
    return fail("image: the path of a JPEG, PNG or WebP file.");
  }
  const layout = raw.layout === undefined || raw.layout === null ? "" : raw.layout;
  if (
    typeof layout !== "string" ||
    layout.trim().length > FOLDER_LIMITS.layout ||
    (layout.trim() && !SLUG.test(layout.trim()))
  ) {
    return fail("layout: the identifier of a layout.");
  }
  const bundles = raw.bundles === undefined ? [] : raw.bundles;
  if (!Array.isArray(bundles) || bundles.some((b) => typeof b !== "string")) {
    return fail("bundles: a list of bundle slugs.");
  }
  return {
    ok: true,
    folder: {
      id,
      name,
      ...(description.trim() ? { description: description.trim() } : {}),
      parent: parent.trim() || null,
      image: image.trim() || null,
      ...(layout.trim() ? { layout: layout.trim() } : {}),
      bundles: [...new Set((bundles as string[]).map((b) => b.trim()).filter(Boolean))],
    },
  };
}

/**
 * The folders of a library file written as an outline, made into the flat
 * list that `checkFolders` reads and the admin changes. In the outline a
 * folder may hold its subfolders in `folders`, which gives them their
 * parent, and may leave out its `id`, which then comes from its name as
 * when the admin creates a folder: a slug, with `-2`, `-3` … when it is
 * taken. The flat form, with `id` and `parent`, stays as it is, and both
 * may be mixed. Entries that are not objects, and a `folders` that is not
 * a list, stay so that `checkFolders` names them. Anything but a list is
 * returned as it is.
 */
export function outlineFolders(input: unknown): unknown {
  if (!Array.isArray(input)) return input;
  const isEntry = (e: unknown): e is Record<string, unknown> =>
    !!e && typeof e === "object" && !Array.isArray(e);
  // The ids that are written come first, wherever they stand.
  const taken = new Set<string>();
  const collect = (list: unknown[]) => {
    for (const e of list) {
      if (!isEntry(e)) continue;
      if (typeof e.id === "string" && e.id.trim()) taken.add(e.id.trim());
      if (Array.isArray(e.folders)) collect(e.folders);
    }
  };
  collect(input);
  const out: unknown[] = [];
  const walk = (list: unknown[], parent: string | null) => {
    for (const e of list) {
      if (!isEntry(e)) {
        out.push(e);
        continue;
      }
      const { folders: children, ...entry } = e;
      if (entry.id === undefined && typeof entry.name === "string" && entry.name.trim()) {
        const base = slugify(entry.name, FOLDER_LIMITS.id - 4) || "folder";
        let id = base;
        for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
        taken.add(id);
        entry.id = id;
      }
      if (parent !== null && entry.parent === undefined) entry.parent = parent;
      if (children !== undefined && !Array.isArray(children)) entry.folders = children;
      out.push(entry);
      if (Array.isArray(children)) {
        walk(children, typeof entry.id === "string" ? entry.id.trim() : "(without id)");
      }
    }
  };
  walk(input, null);
  return out;
}

/**
 * Reads the list `folders` of the library file. Returns the folders that
 * hold, in the order of the list, and why the others were left out.
 */
export function checkFolders(input: unknown): { folders: Folder[]; errors: string[] } {
  if (input === undefined) return { folders: [], errors: [] };
  if (!Array.isArray(input)) return { folders: [], errors: ['"folders" is a list.'] };
  const errors: string[] = [];
  const candidates: Folder[] = [];
  input.forEach((entry, i) => {
    const id = (entry as { id?: unknown } | null)?.id;
    const label = typeof id === "string" ? `"${id}"` : `no. ${i + 1}`;
    const checked = checkOne(entry);
    if (!checked.ok) errors.push(`The folder ${label} is invalid (${checked.reason})`);
    else if (candidates.some((f) => f.id === checked.folder.id)) {
      errors.push(`The folder id ${label} stands more than once.`);
    } else if (candidates.length >= FOLDER_LIMITS.count) {
      errors.push(`More than ${FOLDER_LIMITS.count} folders; ${label} is left out.`);
    } else candidates.push(checked.folder);
  });
  // Keep a folder only when its way up reaches the top within three levels.
  const byId = new Map(candidates.map((f) => [f.id, f]));
  /** The level of a folder, or why it is left out. */
  const level = new Map<string, number | string>();
  const levelOf = (f: Folder, seen: Set<string>): number | string => {
    const known = level.get(f.id);
    if (known !== undefined) return known;
    if (seen.has(f.id)) return CIRCLE;
    seen.add(f.id);
    let result: number | string;
    const parent = f.parent === null ? null : byId.get(f.parent);
    if (f.parent === null) result = 1;
    else if (!parent) {
      result = `The folder "${f.id}" names the parent "${f.parent}", which does not exist.`;
    } else {
      const up = levelOf(parent, seen);
      result =
        up === CIRCLE
          ? CIRCLE
          : typeof up === "string"
            ? `The folder "${f.id}" lies below a folder that is left out.`
            : up + 1 > FOLDER_LIMITS.depth
              ? `The folder "${f.id}" lies deeper than ${FOLDER_LIMITS.depth} levels.`
              : up + 1;
    }
    level.set(f.id, result);
    return result;
  };
  const kept: Folder[] = [];
  for (const f of candidates) {
    const l = levelOf(f, new Set());
    if (l === CIRCLE) errors.push(`The folder "${f.id}" lies in a circle of parents.`);
    else if (typeof l === "string") errors.push(l);
    else kept.push(f);
  }
  // Names are unique among siblings, regardless of case.
  const result: Folder[] = [];
  for (const f of kept) {
    const twin = result.find(
      (o) => o.parent === f.parent && o.name.toLowerCase() === f.name.toLowerCase(),
    );
    if (twin) errors.push(`The folders "${twin.id}" and "${f.id}" have the same name.`);
    else result.push(f);
  }
  // A folder whose parent lost to a twin drops out with it.
  const ids = new Set(result.map((f) => f.id));
  const folders = result.filter((f) => {
    for (let p = f.parent; p !== null; p = byId.get(p)?.parent ?? null) {
      if (!ids.has(p)) {
        errors.push(`The folder "${f.id}" lies below a folder that is left out.`);
        return false;
      }
    }
    return true;
  });
  return { folders, errors };
}

/** The folders as a tree, against the bundles that are in the index. */
export class FolderTree {
  private readonly byId: Map<string, Folder>;

  constructor(
    readonly folders: Folder[],
    /** The slugs of the bundles in the index. */
    private readonly known: ReadonlySet<string>,
    private readonly collator: Intl.Collator = new Intl.Collator("en"),
  ) {
    this.byId = new Map(folders.map((f) => [f.id, f]));
  }

  get(id: string): Folder | null {
    return this.byId.get(id) ?? null;
  }

  private sorted(list: Folder[]): Folder[] {
    return [...list].sort((a, b) => this.collator.compare(a.name, b.name));
  }

  /** The folders of the top level, by name. */
  roots(): Folder[] {
    return this.sorted(this.folders.filter((f) => f.parent === null));
  }

  /** The direct subfolders, by name. */
  under(id: string): Folder[] {
    return this.sorted(this.folders.filter((f) => f.parent === id));
  }

  /** The slugs directly in a folder that are in the index. */
  bundles(id: string): string[] {
    return (this.byId.get(id)?.bundles ?? []).filter((s) => this.known.has(s));
  }

  /** The slugs in a folder and all its subfolders that are in the index. */
  deepBundles(id: string): Set<string> {
    const all = new Set(this.bundles(id));
    for (const sub of this.under(id)) for (const s of this.deepBundles(sub.id)) all.add(s);
    return all;
  }

  /** The way from the top to a folder, the folder last. */
  path(id: string): Folder[] {
    const way: Folder[] = [];
    for (let f = this.get(id); f; f = f.parent ? this.get(f.parent) : null) way.unshift(f);
    return way;
  }

  /** The folders a bundle stands in, by their way. */
  of(slug: string): Folder[] {
    return this.folders.filter((f) => f.bundles.includes(slug));
  }

  /**
   * The layout of a folder: its own, else that of the nearest folder above
   * with one. A layout that `known` refuses counts as none.
   */
  layoutOf(id: string, known: (layout: string) => boolean): string | null {
    const own = this.path(id)
      .reverse()
      .find((f) => f.layout && known(f.layout));
    return own?.layout ?? null;
  }

  /**
   * The layout of a bundle: that of the first folder in the list that holds
   * the bundle and has one, itself or from above.
   */
  layoutOfBundle(slug: string, known: (layout: string) => boolean): string | null {
    for (const f of this.of(slug)) {
      const layout = this.layoutOf(f.id, known);
      if (layout) return layout;
    }
    return null;
  }

  /** The slugs that stand in no folder. */
  loose(slugs: string[]): string[] {
    const placed = new Set(this.folders.flatMap((f) => f.bundles));
    return slugs.filter((s) => !placed.has(s));
  }

  /** Per folder the slugs it names that are not in the index. */
  orphans(): Array<{ folder: Folder; slugs: string[] }> {
    return this.folders
      .map((folder) => ({ folder, slugs: folder.bundles.filter((s) => !this.known.has(s)) }))
      .filter((o) => o.slugs.length > 0);
  }
}

/** The way of a folder as text, such as "Machines › Lamps". */
export function wayText(tree: FolderTree, id: string): string {
  return tree
    .path(id)
    .map((f) => f.name)
    .join(" › ");
}

/** The folders depth first, each with its level. */
export function flat(tree: FolderTree): Array<{ folder: Folder; level: number }> {
  const out: Array<{ folder: Folder; level: number }> = [];
  const walk = (list: Folder[], level: number) => {
    for (const folder of list) {
      out.push({ folder, level });
      walk(tree.under(folder.id), level + 1);
    }
  };
  walk(tree.roots(), 1);
  return out;
}
