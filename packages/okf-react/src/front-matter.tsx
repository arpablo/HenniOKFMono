import { KeptDetails } from "./kept-details";
import type { OkfLabels } from "./labels-en";

/**
 * The disclosure "All front matter" below every page: closed, for every visitor, the raw block as it stands in
 * the file, as code, read-only. Extension keys are shown nowhere else.
 */
export function AllFrontMatter({
  block,
  t,
  note,
}: {
  /** The raw block between the fences, or null when the file has none. */
  block: string | null;
  t: OkfLabels;
  /** A sentence above the block, such as that it applies to the bundle. */
  note?: string;
}) {
  return (
    <KeptDetails fold="front-matter" className="okf-panel okf-front-matter">
      <summary>
        <h2 className="okf-panel__title">{t.reading.allFrontMatter}</h2>
      </summary>
      <div className="okf-front-matter__body">
        {note && <p>{note}</p>}
        {block === null ? (
          <p>{t.reading.noFrontMatter}</p>
        ) : (
          <>
            <p className="okf-front-matter__hint">{t.reading.allFrontMatterHint}</p>
            <pre role="region" aria-label={t.reading.allFrontMatter} tabIndex={0}>
              <code>{block}</code>
            </pre>
          </>
        )}
      </div>
    </KeptDetails>
  );
}
