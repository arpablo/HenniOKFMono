"use client";

import { setCommentMode, useCommentMode } from "@okfmono/okf-react/comment-mode-state";

/** Switches the comment mode: while it is on, a click on a place of a page comments it. */
export function CommentSwitch() {
  const on = useCommentMode();
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setCommentMode(!on)}
      className="okf-button"
    >
      {on ? "Stop commenting" : "Comment on a passage"}
    </button>
  );
}
