import { pageLink } from "@okfmono/okf-index/view";
import { getTexts } from "../i18n/server";
import { getEmbedView } from "../lib/embed-view";
import { openMap } from "../lib/open-map";
import { flatEntries } from "../lib/reader-entries";
import { turnTo } from "../lib/reading";
import { ConceptText } from "./concept-text";

/**
 * One concept of a map for its reader. It reads for itself, within the
 * request, what the visitor may see; what is gone or hidden says that it
 * cannot be read.
 */
export async function MapConcept({
  slug,
  route,
  id,
}: {
  slug: string;
  route: string;
  /** The ID of the entry in the outline of the map. */
  id: string;
}) {
  const { locale, t } = await getTexts();
  const open = await openMap(slug, route);
  const entry = open ? flatEntries(open.entries).find((e) => e.id === id) : undefined;
  const page = entry?.pageId ? open!.reading.view.byId.get(entry.pageId) : undefined;
  if (!open || !entry || !page) {
    return <p role="alert">{t.reading.unreadable}</p>;
  }
  return (
    <ConceptText
      reading={turnTo(open.reading, page)}
      entry={entry}
      anchors={open.anchors}
      href={pageLink(open.reading.view, page.pageId)!.href}
      embeds={await getEmbedView()}
      locale={locale}
      t={t}
    />
  );
}
