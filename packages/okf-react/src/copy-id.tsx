"use client";
import { useState } from "react";
export function CopyId({
  value,
  labels,
}: {
  value: string;
  labels: { copy: string; copied: string; failed: string };
}) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(labels.copied);
    } catch {
      setMessage(labels.failed);
    }
  }
  return (
    <div>
      <button type="button" className="min-h-11 text-okf-accent underline" onClick={copy}>
        {labels.copy}
      </button>{" "}
      <span role="status">{message}</span>
    </div>
  );
}
