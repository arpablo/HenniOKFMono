"use client";

import { useRef, useState } from "react";

/**
 * A sentence for a language model with a button that copies it. Where the
 * browser refuses the clipboard, the text is selected instead.
 */
export function CopyPrompt({
  text,
  t,
}: {
  text: string;
  t: { label: string; copy: string; copied: string; manual: string };
}) {
  const field = useRef<HTMLQuoteElement>(null);
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(t.copied);
    } catch {
      if (field.current) window.getSelection()?.selectAllChildren(field.current);
      setMessage(t.manual);
    }
  }
  return (
    <div className="welcome-prompt">
      <p className="welcome-prompt__label">{t.label}</p>
      <blockquote ref={field} className="welcome-prompt__text">
        {text}
      </blockquote>
      <div className="welcome-prompt__row">
        <button type="button" className="welcome-button" onClick={copy}>
          {t.copy}
        </button>
        <span role="status">{message}</span>
      </div>
    </div>
  );
}
