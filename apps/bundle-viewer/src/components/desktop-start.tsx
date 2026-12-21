"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  type DesktopState,
  addLocalSourceAction,
  loadExamplesAction,
} from "../app/desktop-actions";
import type { Texts } from "../i18n/en";

/** What the preload script of the desktop application puts on `window`. */
type DesktopBridge = { choose: (kind: "directory" | "zip") => Promise<string | null> };

function bridge(): DesktopBridge | null {
  return (window as unknown as { okfDesktop?: DesktopBridge }).okfDesktop ?? null;
}

/**
 * The buttons of the desktop application that add a source through the file
 * dialog of the system, and on the first start the one that loads the
 * examples. Outside the desktop application nothing of it is shown.
 */
export function DesktopSources({
  t,
  examples = false,
}: {
  t: Texts["desktop"];
  /** Whether to offer the examples, on the empty start page. */
  examples?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<DesktopState>(null);
  const [busy, start] = useTransition();
  const run = (work: () => Promise<DesktopState>) =>
    start(async () => {
      const result = await work();
      setState(result);
      if (result && "ok" in result) router.refresh();
    });
  const choose = (kind: "directory" | "zip") =>
    run(async () => {
      const file = await bridge()?.choose(kind);
      return file ? addLocalSourceAction(file) : null;
    });
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => choose("directory")}
          className="okf-button okf-button--primary"
        >
          {t.addFolder}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => choose("zip")}
          className="okf-button"
        >
          {t.addZip}
        </button>
      </div>
      {examples && (
        <p className="mt-4">
          {t.examplesText}{" "}
          <button
            type="button"
            disabled={busy}
            onClick={() => run(loadExamplesAction)}
            className="okf-button"
          >
            {t.loadExamples}
          </button>
        </p>
      )}
      {state && (
        <p role="status" className="mt-3">
          {"ok" in state ? state.ok : state.error}
          {"detail" in state && state.detail ? ` ${state.detail}` : ""}
        </p>
      )}
    </div>
  );
}
