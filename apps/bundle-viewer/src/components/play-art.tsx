/**
 * An illustration of the style variant Playground. It stands in the page in
 * every variant, so that a preview of the variant shows it at once, and
 * only the rules of `playful.css` make it visible; a hidden image with
 * `loading="lazy"` is not fetched. It is decoration: the text beside it
 * says what the place is.
 */

/** The illustrations in `public/play/`. */
export type PlayArtName =
  "hero" | "folder" | "bundle" | "empty" | "not-found" | "search-none" | "sign-in";

const SIZES: Record<PlayArtName, [number, number]> = {
  hero: [1600, 800],
  folder: [960, 720],
  bundle: [960, 720],
  empty: [720, 720],
  "not-found": [720, 720],
  "search-none": [720, 720],
  "sign-in": [720, 900],
};

export function PlayArt({ name }: { name: PlayArtName }) {
  const [width, height] = SIZES[name];
  return (
    // Decoration, unchanged, without an optimizer.
    <img
      src={`/play/${name}.webp`}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      className={`okf-play-art okf-play-art--${name}`}
    />
  );
}
