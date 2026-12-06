import type { Element as HastElement } from "hast";
import { type Warning, WARNING_INFO, parseWarning } from "@okfmono/okf/warning-block";

/**
 * A warning from a fenced block `warning`:
 * the signal word panel with the safety alert symbol, the panel of the
 * hazard signs and the message. The application brings no signs of its own,
 * never translates the signal word and never adds one. The CSS hooks are
 * `okf-safety`, `okf-safety--<level>`, `okf-safety__signal`,
 * `okf-safety__signs` and `okf-safety__message`; how a warning looks beyond
 * the subtle form is a parameter of the style.
 */

/** An image of the bundle as the media route serves it. */
export type WarningImage = { href: string; width?: number | null; height?: number | null };

/** The text of a `code` element. */
function codeText(code: HastElement): string {
  return code.children.map((c) => (c.type === "text" ? c.value : "")).join("");
}

/**
 * The warning of a `pre` whose `code` carries the info string `warning` and a
 * valid block; null otherwise, and the block stays code: a faulty warning
 * never disappears.
 */
export function warningFromPre(
  pre: HastElement | undefined,
): { warning: Warning; embedded: boolean } | null {
  const code = pre?.children.find(
    (c): c is HastElement => c.type === "element" && c.tagName === "code",
  );
  if (!code) return null;
  const classes = code.properties?.className;
  if (!Array.isArray(classes) || !classes.includes(`language-${WARNING_INFO}`)) return null;
  const read = parseWarning(codeText(code));
  if (!read.ok) return null;
  return { warning: read.warning, embedded: code.properties?.dataEmbedded === "yes" };
}

function Sign({ image, className }: { image: WarningImage; className: string }) {
  return (
    // Media come unchanged from the bundle, without an optimizer.
    <img
      className={className}
      src={image.href}
      alt=""
      width={image.width && image.height ? image.width : undefined}
      height={image.width && image.height ? image.height : undefined}
      loading="lazy"
      decoding="async"
    />
  );
}

export function WarningBlock({
  warning: w,
  id,
  embedded,
  image,
}: {
  warning: Warning;
  id?: string;
  /** In an entry of a numbered list: an embedded warning; otherwise related to its section. */
  embedded: boolean;
  /** An image of the bundle by the path as it stands in the block; null if there is none. */
  image: (path: string) => WarningImage | null;
}) {
  const symbols = w.symbols.map((p) => image(p)).filter((b): b is WarningImage => b !== null);
  // One sign, not two: a hazard sign stands for itself, the
  // general safety alert sign only stands where no hazard sign is given.
  const sign = w.sign && symbols.length === 0 ? image(w.sign) : null;
  const classes = ["okf-safety", `okf-safety--${w.level}`];
  if (embedded) classes.push("okf-safety--embedded");
  if (w.standard) classes.push(`okf-safety--${w.standard}`);
  return (
    <div id={id} className={classes.join(" ")} role="note" data-level={w.level}>
      <div className="okf-safety__signal">
        {sign && <Sign image={sign} className="okf-safety__alert" />}
        <p className="okf-safety__signal-word">{w.signal}</p>
      </div>
      {symbols.length > 0 && (
        <div className="okf-safety__signs">
          {symbols.map((s, i) => (
            <Sign key={i} image={s} className="okf-safety__sign" />
          ))}
        </div>
      )}
      <div className="okf-safety__message">
        {w.title && <p className="okf-safety__title">{w.title}</p>}
        {w.message.map((part, i) =>
          part.kind === "paragraph" ? (
            <p key={i}>{part.text}</p>
          ) : (
            <ul key={i} className="okf-safety__measures">
              {part.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          ),
        )}
      </div>
    </div>
  );
}
