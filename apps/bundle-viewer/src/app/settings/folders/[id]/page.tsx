import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageRequires } from "@okfmono/okf-next/session";
import {
  BundlesForm,
  DeleteForm,
  ImageForm,
  LayoutForm,
  MoveForm,
  DescriptionForm,
  NameForm,
  Orphaned,
  type ParentChoice,
} from "@okfmono/okf-react/folder-manager";
import { format } from "@okfmono/okf-react/i18n";
import { customStyles } from "@okfmono/okf-styles/store";
import { currentStyleId, shippedStyles } from "@okfmono/okf-styles/style";
import { NotConfiguredNotice } from "../../../../components/notices";
import { getTexts } from "../../../../i18n/server";
import {
  FOLDERS_PATH,
  folderAddress,
  folderImageAddress,
  folderSettingsAddress,
} from "../../../../lib/addresses";
import { FOLDER_LIMITS, FolderTree, flat, wayText } from "../../../../lib/folders";
import { storedFolders } from "../../../../lib/folder-store";
import { ensureInstance } from "../../../../lib/instance";
import { loadLibrary } from "../../../../lib/load";
import {
  deleteFolderAction,
  describeFolderAction,
  moveFolderAction,
  removeBundleAction,
  removeImageAction,
  renameFolderAction,
  setBundlesAction,
  setImageAction,
  setLayoutAction,
} from "../actions";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: `${t.folderSettings.title}: ${decodeURIComponent((await params).id)}` };
}

/**
 * Editing a folder: name, description, place, cover image, bundles, bundles that left
 * the library, deleting. Only the admin.
 */
export default async function EditFolderPage({ params }: Params) {
  const id = decodeURIComponent((await params).id);
  await ensureInstance();
  await pageRequires("folders", folderSettingsAddress(id));
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const { library } = loaded;
  const F = t.folderSettings;
  const known = new Set(library.bundles.map((b) => b.slug));
  const tree = new FolderTree(
    storedFolders(library.config).folders,
    known,
    new Intl.Collator(locale),
  );
  const folder = tree.get(id);
  if (!folder) notFound();

  // The folder with its subfolders, and how many levels they take.
  const list = flat(tree);
  const own = new Set<string>();
  const walk = (f: string) => {
    own.add(f);
    for (const sub of tree.under(f)) walk(sub.id);
  };
  walk(id);
  const levelOf = new Map(list.map((f) => [f.folder.id, f.level]));
  const height =
    Math.max(...[...own].map((f) => levelOf.get(f) ?? 1)) - (levelOf.get(id) ?? 1) + 1;
  // Where it may go: not into itself or below, and not deeper than three levels.
  const choice: ParentChoice[] = list
    .filter((f) => !own.has(f.folder.id) && f.level + height <= FOLDER_LIMITS.depth)
    .map((f) => ({ id: f.folder.id, way: wayText(tree, f.folder.id) }));
  const inside = new Set(folder.bundles);
  const bundles = [...library.bundles]
    .sort((a, b) => a.title.localeCompare(b.title, locale))
    .map((b) => ({ slug: b.slug, title: b.title, inside: inside.has(b.slug) }));
  const orphaned = folder.bundles.filter((s) => !known.has(s));
  const image = library.images.get(id);
  const layouts = [...shippedStyles(), ...customStyles()].map(({ id, name }) => ({ id, name }));
  const above = folder.parent
    ? tree.layoutOf(folder.parent, (l) => layouts.some((o) => o.id === currentStyleId(l)))
    : null;
  const inherited = above && layouts.find((l) => l.id === currentStyleId(above));
  const question =
    own.size === 1
      ? format(F.deleteQuestionOne, { name: folder.name })
      : format(F.deleteQuestion, { name: folder.name, n: own.size });

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <p>
        <a href={FOLDERS_PATH} className="okf-link">
          {F.back}
        </a>
      </p>
      <h1 className="okf-title">{wayText(tree, id)}</h1>
      <p className="mb-8">
        <a href={folderAddress(id)} className="okf-link">
          {F.view}
        </a>
      </p>
      <div className="okf-stack">
        <section aria-labelledby="folder-name" className="okf-stack">
          <h2 id="folder-name" className="okf-subtitle">
            {F.name}
          </h2>
          <NameForm id={id} name={folder.name} action={renameFolderAction} t={t} />
        </section>
        <section aria-labelledby="folder-description" className="okf-stack">
          <h2 id="folder-description" className="okf-subtitle">
            {F.description}
          </h2>
          <DescriptionForm
            id={id}
            description={folder.description ?? ""}
            maxLength={FOLDER_LIMITS.description}
            action={describeFolderAction}
            t={t}
          />
        </section>
        <section aria-labelledby="folder-place" className="okf-stack">
          <h2 id="folder-place" className="okf-subtitle">
            {F.move}
          </h2>
          <MoveForm
            id={id}
            parent={folder.parent}
            choice={choice}
            action={moveFolderAction}
            t={t}
          />
        </section>
        <section aria-labelledby="folder-image" className="okf-stack">
          <h2 id="folder-image" className="okf-subtitle">
            {F.image}
          </h2>
          <ImageForm
            id={id}
            image={image ? folderImageAddress(id, image.version) : null}
            upload={setImageAction}
            remove={removeImageAction}
            t={t}
          />
        </section>
        <section aria-labelledby="folder-layout" className="okf-stack">
          <h2 id="folder-layout" className="okf-subtitle">
            {F.layout}
          </h2>
          <LayoutForm
            id={id}
            layout={folder.layout ? currentStyleId(folder.layout) : null}
            layouts={layouts}
            inherited={inherited ? inherited.name : null}
            action={setLayoutAction}
            t={t}
          />
        </section>
        <section aria-labelledby="folder-bundles" className="okf-stack">
          <h2 id="folder-bundles" className="okf-subtitle">
            {F.bundles}
          </h2>
          {orphaned.length > 0 && (
            <div className="okf-stack">
              <p className="okf-muted">{F.orphanedText}</p>
              <ul className="okf-stack">
                {orphaned.map((slug) => (
                  <Orphaned key={slug} id={id} slug={slug} action={removeBundleAction} t={t} />
                ))}
              </ul>
            </div>
          )}
          <BundlesForm id={id} bundles={bundles} action={setBundlesAction} t={t} />
        </section>
        <section>
          <DeleteForm id={id} question={question} action={deleteFolderAction} t={t} />
        </section>
      </div>
    </section>
  );
}
