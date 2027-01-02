"use client";

import { useEffect, useState } from "react";
import { ChevronIcon } from "@okfmono/okf-react/icons";

type HistoryState = { back: boolean; forward: boolean };

/** What the preload script of the desktop application offers the header. */
type Bridge = {
  go: (way: "back" | "forward") => void;
  onHistory: (listener: (state: HistoryState) => void) => () => void;
};

const bridge = () => (window as unknown as { okfDesktop?: Partial<Bridge> }).okfDesktop;

/**
 * The arrows back and forward in the header of the desktop application, whose
 * window has no bar of a browser. The application knows where the window can go.
 */
export function DesktopHistory({ texts }: { texts: { back: string; forward: string } }) {
  const [state, setState] = useState<HistoryState>({ back: false, forward: false });
  useEffect(() => bridge()?.onHistory?.(setState), []);
  return (
    <div className="flex shrink-0 items-center">
      {(["back", "forward"] as const).map((way) => (
        <button
          key={way}
          type="button"
          title={texts[way]}
          aria-label={texts[way]}
          disabled={!state[way]}
          onClick={() => bridge()?.go?.(way)}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-okf text-okf-ink transition-colors hover:text-okf-accent disabled:cursor-default disabled:text-okf-ink disabled:opacity-30"
        >
          <ChevronIcon className={`size-5 ${way === "back" ? "rotate-90" : "-rotate-90"}`} />
        </button>
      ))}
    </div>
  );
}
