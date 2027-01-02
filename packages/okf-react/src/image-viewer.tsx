"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The image viewer: an image of a page body opens large over the page on a
 * click, Enter or Space, in a modal dialog; Escape, a click or the button
 * closes it, and the focus returns to the image. Images inside links stay
 * links. The fade is left out with `prefers-reduced-motion`.
 *
 * A link to an image of the bundle (`VIEWER_LINKS`) opens that image the same
 * way, since the file alone fills the window without a way back. With a key
 * held, such as the one for a new tab, it stays an ordinary link.
 *
 * An application renders it once, in its layout; it finds the images that
 * `OkfMarkdown` writes (`.okf-content img.okf-image`) after every change of
 * page and makes them operable with the keyboard. The icons in a sentence are
 * left out, unless they are shrunk: large they show no more. `selector` widens or narrows the images
 * it takes.
 */

export const VIEWER_IMAGES =
  ".okf-content img.okf-image:is(:not(.okf-image--icon), .okf-image--shrunk)";

/** The links to an image of the bundle, as `OkfMarkdown` and `PathFieldView` write them. */
export const VIEWER_LINKS = "a[data-okf-image]";

type Open = { src: string; alt: string; trigger: HTMLElement };

export function ImageViewer({
  selector = VIEWER_IMAGES,
  t,
}: {
  selector?: string;
  t: Pick<OkfLabels, "reading">;
}) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const R = t.reading;

  // The images come from the server; after every change of page they become
  // operable with the keyboard.
  useEffect(() => {
    const enlargeable = (el: Element | null): el is HTMLImageElement =>
      el instanceof HTMLImageElement && el.matches(selector) && !el.closest("a");
    for (const img of document.querySelectorAll<HTMLImageElement>(selector)) {
      if (!enlargeable(img)) continue;
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-haspopup", "dialog");
      if (!img.getAttribute("aria-label")) {
        img.setAttribute(
          "aria-label",
          img.alt ? format(R.enlarge, { alt: img.alt }) : R.enlargeImage,
        );
      }
      img.classList.add("okf-image--enlargeable");
    }
    for (const link of document.querySelectorAll(VIEWER_LINKS)) {
      link.setAttribute("aria-haspopup", "dialog");
    }
    const show = (img: HTMLImageElement) =>
      setOpen({ src: img.currentSrc || img.src, alt: img.alt, trigger: img });
    const click = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const link = target?.closest<HTMLAnchorElement>(VIEWER_LINKS);
      if (link) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const alt = link.textContent?.trim() || link.querySelector("img")?.alt || "";
        setOpen({ src: link.href, alt, trigger: link });
        return;
      }
      if (!enlargeable(target)) return;
      e.preventDefault();
      show(target);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target as Element | null;
      if (!enlargeable(target)) return;
      e.preventDefault();
      show(target);
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, [path, selector, R]);

  useEffect(() => {
    const d = dialog.current;
    if (open && d && !d.open) d.showModal();
  }, [open]);

  // The dialog stands in the layout: going back or forward would leave it over
  // another page.
  useEffect(() => () => dialog.current?.close(), [path]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="okf-image-viewer"
      aria-label={open?.alt || R.image}
      onClose={() => {
        open?.trigger.focus();
        setOpen(null);
      }}
      onClick={close}
    >
      {open && (
        <figure className="okf-image-viewer__figure">
          <img
            src={open.src}
            alt={open.alt}
            referrerPolicy="no-referrer"
            className="okf-image-viewer__image"
          />
          {open.alt && (
            <figcaption className="okf-image-viewer__caption">{open.alt}</figcaption>
          )}
          <button type="button" onClick={close} autoFocus className="okf-image-viewer__close">
            {R.close}
          </button>
        </figure>
      )}
    </dialog>
  );
}
