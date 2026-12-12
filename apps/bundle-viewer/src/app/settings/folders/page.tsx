import type { Metadata } from "next";
import { pageRequires } from "@okfmono/okf-next/session";
import {
  LibraryTitleForm,
  NewFolder,
  type ParentChoice,
} from "@okfmono/okf-react/folder-manager";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../components/notices";
import { folderExtent } from "../../../components/tiles";
import { getTexts } from "../../../i18n/server";
import { FOLDERS_PATH, folderSettingsAddress } from "../../../lib/addresses";
import { FOLDER_LIMITS, FolderTree, flat, wayText } from "../../../lib/folders";
import { TITLE_LENGTH, storedFolders } from "../../../lib/folder-store";
import { ensureInstance } from "../../../lib/instance";
import { loadLibrary } from "../../../lib/load";
import { createFolderAction, setTitleAction } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTexts()).t.folderSettings.title };
}

/**
 * The title of the library, every folder as an indented tree, and a new
 * folder. Only the admin. The
 * folders come from `library.json` as it stands, also before the next
 * reading; faulty entries are named and stay as they are.
 */
export default async function FoldersPage() {
  await ensureInstance();
  await pageRequires("folders", FOLDERS_PATH);
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const F = t.folderSettings;
  const stored = storedFolders(loaded.library.config);
  const tree = new FolderTree(
    stored.folders,
    new Set(loaded.library.bundles.map((b) => b.slug)),
    new Intl.Collator(locale),
  );
  const list = flat(tree);
  // New folders only under folders that have room for one more level.
  const choice: ParentChoice[] = list
    .filter((f) => f.level < FOLDER_LIMITS.depth)
    .map((f) => ({ id: f.folder.id, way: wayText(tree, f.folder.id) }));
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="okf-title">{F.title}</h1>
      <div className="mb-10">
        <LibraryTitleForm
          title={typeof stored.raw.title === "string" ? stored.raw.title : ""}
          fallback={t.app.title}
          maxLength={TITLE_LENGTH}
          action={setTitleAction}
          t={t}
        />
      </div>
      <p className="okf-muted mb-8">{F.text}</p>
      {stored.errors.length > 0 && (
        <div className="okf-notice mb-8" data-kind="error">
          <p>{F.faulty}</p>
          <ul lang="en">
            {stored.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {list.length === 0 ? (
        <p>{F.none}</p>
      ) : (
        <ul className="okf-stack">
          {list.map(({ folder, level }) => {
            const orphaned = folder.bundles.length - tree.bundles(folder.id).length;
            return (
              <li
                key={folder.id}
                style={{ paddingLeft: `${(level - 1) * 1.75}rem` }}
                data-folder={folder.id}
              >
                <a href={folderSettingsAddress(folder.id)} className="okf-link">
                  {folder.name}
                </a>{" "}
                <span className="okf-muted">
                  {folderExtent(
                    tree.under(folder.id).length,
                    tree.bundles(folder.id).length,
                    t,
                  )}
                </span>
                {orphaned > 0 && (
                  <span className="okf-muted">
                    {" · "}
                    {format(F.orphanedCount, { n: orphaned })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <h2 className="okf-subtitle mt-12 mb-4">{F.create}</h2>
      <NewFolder choice={choice} action={createFolderAction} t={t} />
    </section>
  );
}
