"use client";

import type { ReactNode } from "react";
import { setPagePanelFold, usePagePanelFold } from "./page-panel-state";

/**
 * A `<details>` of the panel of a page that stays as the reader left it: open
 * on one page, it is open on the next one too. `fold` names it, the same on
 * every page. The server delivers it closed.
 */
export function KeptDetails({
  fold,
  id,
  className,
  children,
}: {
  fold: string;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const open = usePagePanelFold(fold);
  return (
    <details
      id={id}
      className={className}
      open={open}
      onToggle={(e) => {
        // The toggle of a part inside comes here too.
        if (e.target === e.currentTarget) setPagePanelFold(fold, e.currentTarget.open);
      }}
    >
      {children}
    </details>
  );
}
