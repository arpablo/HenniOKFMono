import type { ComponentProps } from "react";

/**
 * The pictures of the style variants Playground and Rhino. They stand in the
 * page in every variant, so that a preview of a variant shows them at once,
 * and only the rules of `playful.css` and `rhino.css` make them visible; a
 * hidden image with `loading="lazy"` is not fetched. `PlayArt` is
 * decoration: the text beside it says what the place is.
 */

/** The places with a picture, in `public/play/` and `public/rhino/`. */
export type PlayArtName =
  "hero" | "folder" | "bundle" | "empty" | "not-found" | "search-none" | "sign-in";

type Size = [number, number];

const PLAY: Record<PlayArtName, Size> = {
  hero: [1600, 800],
  folder: [960, 720],
  bundle: [960, 720],
  empty: [720, 720],
  "not-found": [720, 720],
  "search-none": [720, 720],
  "sign-in": [720, 900],
};

const RHINO: Record<PlayArtName, Size> = {
  hero: [2000, 1143],
  folder: [1600, 914],
  bundle: [960, 640],
  empty: [720, 720],
  "not-found": [720, 720],
  "search-none": [720, 720],
  "sign-in": [960, 1200],
};

export function PlayArt({ name }: { name: PlayArtName }) {
  return (
    // Decoration, unchanged, without an optimizer.
    <>
      <img
        src={`/play/${name}.webp`}
        alt=""
        width={PLAY[name][0]}
        height={PLAY[name][1]}
        loading="lazy"
        className={`okf-play-art okf-play-art--${name}`}
      />
      <img
        src={`/rhino/${name}.webp`}
        alt=""
        width={RHINO[name][0]}
        height={RHINO[name][1]}
        loading="lazy"
        className={`okf-rhino-art okf-rhino-art--${name}`}
      />
    </>
  );
}

/** The photos of `public/rhino/` that take the place of a photo of the viewer. */
export type RhinoPhotoName =
  | "sources"
  | "folders"
  | "users"
  | "guests"
  | "visibility"
  | "styles"
  | "extensions"
  | "plugins"
  | "status"
  | "library"
  | "trust"
  | "agents"
  | "end";

/**
 * A photo of the viewer, and under Rhino its own one in the same place, under
 * Playground too where `play` names one of `public/play/`. Only one of them
 * is displayed, so a screen reader reads one text.
 */
export function StyledPhoto({
  rhino,
  play,
  alt,
  rhinoAlt = alt,
  className = "",
  ...rest
}: ComponentProps<"img"> & {
  alt: string;
  rhino: RhinoPhotoName;
  play?: "plugins";
  rhinoAlt?: string;
}) {
  return (
    <>
      <img {...rest} alt={alt} className={`okf-photo ${className}`} />
      {play && (
        <img
          {...rest}
          src={`/play/${play}.webp`}
          alt={alt}
          loading="lazy"
          className={`okf-play-photo ${className}`}
        />
      )}
      <img
        {...rest}
        src={`/rhino/${rhino}.webp`}
        alt={rhinoAlt}
        loading="lazy"
        className={`okf-rhino-photo ${className}`}
      />
    </>
  );
}

/** The start on the race track under the stage of the welcome page, only under Rhino. */
export function RhinoStart() {
  return (
    <div className="okf-rhino-start" aria-hidden="true">
      <img src="/rhino/start.webp" alt="" width={2000} height={1143} loading="lazy" />
    </div>
  );
}
