"use client";

/** What the preload script of the desktop application offers this page. */
type Bridge = {
  chooseRules: (kind: "directory" | "zip") => Promise<void>;
  removeRules: () => Promise<void>;
};

const bridge = () => (window as unknown as { okfDesktop?: Partial<Bridge> }).okfDesktop;

/**
 * The buttons with which the person at the desktop application loads a bundle
 * for its rules or takes it away. The application opens the file dialog, starts
 * the viewer anew and shows this page again.
 */
export function DesktopRules({
  chosen,
  texts,
}: {
  /** Whether a bundle is loaded for its rules. */
  chosen: boolean;
  texts: { folder: string; zip: string; remove: string };
}) {
  const primary = "okf-button okf-button--primary";
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        className={chosen ? "okf-button" : primary}
        onClick={() => void bridge()?.chooseRules?.("directory")}
      >
        {texts.folder}
      </button>
      <button
        type="button"
        className="okf-button"
        onClick={() => void bridge()?.chooseRules?.("zip")}
      >
        {texts.zip}
      </button>
      {chosen && (
        <button
          type="button"
          className="okf-button"
          onClick={() => void bridge()?.removeRules?.()}
        >
          {texts.remove}
        </button>
      )}
    </div>
  );
}
