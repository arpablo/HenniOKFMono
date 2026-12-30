"use client";

import Link from "next/link";
import { type ReactNode, ViewTransition, useRef } from "react";
import { playCurl, prepareCurl } from "./page-curl";

/**
 * The way to the previous and the next page as the turning of a leaf. The
 * links name the direction as the type of their transition, and `PageTurn`
 * around the view lets the browser take a picture of the page before and
 * after. The leaf rolls away like paper (`page-curl.ts`), and what lies above
 * what stands in `styles.css`. Every other way to a page
 * changes it at once, and so does a browser without view transitions or a
 * reader who asked for less motion.
 */

/** The types of the transition; the style sheet names them too. */
const TURN = { previous: "okf-turn-previous", next: "okf-turn-next" } as const;

const CLASSES = { [TURN.previous]: "okf-turn", [TURN.next]: "okf-turn", default: "none" };

/**
 * Stands around the whole view of a page, with no element between it and the
 * route. With `still` the links change the page at once.
 */
export function PageTurn({
  still = false,
  children,
}: {
  still?: boolean;
  children: ReactNode;
}) {
  if (still) return children;
  return (
    <ViewTransition
      enter={CLASSES}
      exit={CLASSES}
      default="none"
      onEnter={(_, types) => {
        if (types.includes(TURN.next)) return playCurl(false);
        if (types.includes(TURN.previous)) return playCurl(true);
      }}
    >
      {children}
    </ViewTransition>
  );
}

/** A link that turns the page it stands on; `.okf-page` is the leaf. */
export function TurnLink({
  href,
  direction,
  className,
  children,
}: {
  href: string;
  direction: "previous" | "next";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      ref={ref}
      href={href}
      rel={direction === "next" ? "next" : "prev"}
      className={className}
      transitionTypes={[TURN[direction]]}
      // Both pages are there during the transition; this one is the old leaf.
      onNavigate={() => {
        ref.current?.closest(".okf-page")?.setAttribute("data-leaves", "");
        prepareCurl();
      }}
    >
      {children}
    </Link>
  );
}
