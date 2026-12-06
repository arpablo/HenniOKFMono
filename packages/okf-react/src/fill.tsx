import { Fragment, type ReactNode } from "react";

/**
 * Fills the placeholders `{name}` of a text with React nodes, so that a
 * sentence keeps the word order of its language while a part of it is a
 * link, a time or an actor. An unknown placeholder stays as it is.
 */
export function fill(text: string, values: Record<string, ReactNode>): ReactNode {
  const parts = text.split(/(\{\w+\})/g);
  return parts.map((part, i) => {
    const m = /^\{(\w+)\}$/.exec(part);
    if (m && m[1] in values) return <Fragment key={i}>{values[m[1]]}</Fragment>;
    return part ? <Fragment key={i}>{part}</Fragment> : null;
  });
}
