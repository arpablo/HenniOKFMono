"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { CloseIcon } from "./icons";
import type { OkfLabels } from "./labels-en";

/**
 * A dialog over the page for the choice and the editor of the style
 * variants, on the element `dialog` of the browser: it keeps the focus
 * inside, closes with Escape and gives the focus back.
 */
export function StyleDialog({
  open,
  title,
  close,
  children,
  t,
}: {
  open: boolean;
  title: string;
  close: () => void;
  children: ReactNode;
  t: Pick<OkfLabels, "styles">;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    // After every render, not only when `open` changes: if the browser closes
    // the dialog (Escape) and the caller opens it again at once, `open` stays
    // true, and the dialog would otherwise stay closed.
  });
  return (
    <dialog
      ref={ref}
      className="okf-style-dialog"
      aria-labelledby={id}
      onClose={close}
      onClick={(e) => {
        // A click on the dimmed backdrop hits the element itself.
        if (e.target === ref.current) close();
      }}
    >
      {open && (
        <div className="okf-style-dialog__frame">
          <div className="okf-style-dialog__head">
            <h2 id={id} className="okf-style-dialog__title">
              {title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t.styles.close}
              title={t.styles.close}
              className="okf-dialog-close"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="okf-style-dialog__body">{children}</div>
        </div>
      )}
    </dialog>
  );
}
