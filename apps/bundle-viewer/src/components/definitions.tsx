import Link from "next/link";
import { topHeadingDepth } from "@okfmono/okf/embeds";
import { extensionOn, getBundle, getPage, readPageSource } from "@okfmono/okf-index/read";
import { bundleView, mediaView, pageHref } from "@okfmono/okf-index/view";
import type { Definition } from "@okfmono/okf-index/vocabulary";
import { format } from "@okfmono/okf-react/i18n";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";
import { iconHeightNow } from "../lib/display";
import { featureActive } from "../lib/extensions";

/**
 * What a type or tag means, above the list of its pages: the description of
 * its definition, its other names, the text of the definition, which folds,
 * and the way to its page. One definition starts open. Several, where bundles
 * define a name each on their own, start closed and name their bundle.
 */
export function Definitions({ definitions, t }: { definitions: Definition[]; t: Texts }) {
  if (definitions.length === 0) return null;
  const several = definitions.length > 1;
  return (
    <div className="mt-4 space-y-4" data-definitions={definitions.length}>
      {definitions.map((d, i) => (
        <DefinitionOf
          key={`${d.bundle}/${d.pageId}`}
          definition={d}
          open={!several}
          idPrefix={`definition-${i}--`}
          t={t}
        />
      ))}
    </div>
  );
}

function DefinitionOf({
  definition: d,
  open,
  idPrefix,
  t,
}: {
  definition: Definition;
  open: boolean;
  idPrefix: string;
  t: Texts;
}) {
  const D = t.definitions;
  const bundle = getBundle(d.bundle);
  const page = bundle && getPage(d.bundle, d.pageId);
  const source = page ? readPageSource(bundle, page) : null;
  const text = source?.body.trim() ? source.body : null;
  return (
    <section
      aria-label={format(D.label, { name: d.name, bundle: d.bundleTitle })}
      className="rounded-okf border border-okf-line bg-okf-surface px-5 py-4"
      data-definition={d.bundle}
    >
      {d.description && <p className="text-lg leading-relaxed text-okf-ink">{d.description}</p>}
      {d.aliases.length > 0 && (
        <p className="mt-1 text-sm text-okf-text">
          {D.aliases} {d.aliases.join(", ")}
        </p>
      )}
      {text !== null && page && bundle && (
        <details open={open} className="group mt-3">
          <summary className="w-fit cursor-pointer text-sm font-medium text-okf-accent hover:underline">
            <span className="group-open:hidden">{D.more}</span>
            <span className="hidden group-open:inline">{D.less}</span>
          </summary>
          <div className="okf-content prose mt-3 max-w-none [&>:first-child]:mt-0">
            <DefinitionText text={text} idPrefix={idPrefix} page={page} bundle={bundle} t={t} />
          </div>
        </details>
      )}
      <p className="mt-3 text-sm text-okf-muted">
        <Link href={pageAddress(d.bundle, d.route)} className="text-okf-accent hover:underline">
          {D.open}
        </Link>
        {" · "}
        {d.bundleTitle}
      </p>
    </section>
  );
}

/** The text of a definition; its links and images resolve from its own page. */
function DefinitionText({
  text,
  idPrefix,
  page,
  bundle,
  t,
}: {
  text: string;
  idPrefix: string;
  page: NonNullable<ReturnType<typeof getPage>>;
  bundle: NonNullable<ReturnType<typeof getBundle>>;
  t: Texts;
}) {
  const view = bundleView(bundle);
  const top = topHeadingDepth(text);
  const context: RenderContext = {
    file: page.file,
    files: view.files,
    page: (file, fragment) => pageHref(view, file, fragment),
    media: (file) => mediaView(view, file),
    citations: [],
    sourceLabels: {},
    sanctionedLine: null,
    // The places of the text belong to the page of the definition.
    elementIds: false,
    iconHeight: iconHeightNow(),
    webImages: featureActive("web-images"),
    warningBlocks: extensionOn("hazards"),
    // Its headings stand below the title of the list.
    headingShift: top === null ? 0 : 2 - top,
    footnotesLevel: 3,
    idPrefix,
    labels: t.reading,
  };
  return <OkfMarkdown text={text} context={context} />;
}
