"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * A part of a page that unfolds like paper when it opens: it hangs at its
 * upper edge, folded back, and swings to the front, while the text below it
 * makes room for as much as is seen of it. Closing folds it again and then
 * takes it off the page. Turned round halfway, it goes back from where it is.
 *
 * It opens and closes at once with `still`, outside the window, and for a
 * reader who asked for less motion.
 */

const OPEN_MS = 520;
const CLOSE_MS = 320;
/** The angle at which the part lies folded, in degrees. */
const FOLDED = 88;
/** The distance of the eye, in pixels. */
const EYE = 1400;
const STEPS = 24;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Unfold({
  open,
  still = false,
  id,
  className,
  children,
}: {
  open: boolean;
  /** Opens and closes without the movement. */
  still?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  /** How far it is unfolded, from 0 to 1. */
  const at = useRef(0);

  useIsomorphicLayoutEffect(() => {
    const box = outer.current;
    const leaf = inner.current;
    if (!box || !leaf) return;
    const from = at.current;
    const to = open ? 1 : 0;
    const done = () => {
      at.current = to;
      if (!open) setShown(false);
    };
    const { top, bottom } = box.getBoundingClientRect();
    if (
      from === to ||
      still ||
      bottom < 0 ||
      top > window.innerHeight ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      done();
      return;
    }
    const height = leaf.offsetHeight;
    const boxFrames: Keyframe[] = [];
    const leafFrames: Keyframe[] = [];
    for (let i = 0; i <= STEPS; i++) {
      const part = from + ((to - from) * i) / STEPS;
      const angle = FOLDED * (1 - part);
      const turn = (angle * Math.PI) / 180;
      // Where the lower edge is seen: the box ends exactly there.
      const seen = (height * Math.cos(turn) * EYE) / (EYE + height * Math.sin(turn));
      boxFrames.push({ height: `${seen}px`, overflow: "clip" });
      leafFrames.push({
        transform: `perspective(${EYE}px) rotateX(${-angle}deg)`,
        transformOrigin: "50% 0",
        opacity: 0.25 + 0.75 * part,
      });
    }
    const timing = {
      duration: (open ? OPEN_MS : CLOSE_MS) * Math.abs(to - from),
      easing: open ? "cubic-bezier(0.22, 0.7, 0.3, 1)" : "ease-in",
      // Closed, it stays folded until it is taken off the page.
      fill: "forwards" as const,
    };
    const room = box.animate(boxFrames, timing);
    const swing = leaf.animate(leafFrames, timing);
    room.onfinish = () => {
      done();
      if (!open) return;
      room.cancel();
      swing.cancel();
    };
    return () => {
      const progress = room.effect?.getComputedTiming().progress;
      if (room.playState === "running" && typeof progress === "number") {
        at.current = from + (to - from) * progress;
      }
      room.onfinish = null;
      room.cancel();
      swing.cancel();
    };
    // `still` counts at the moment of the change only.
  }, [open]);

  if (!shown) return null;
  return (
    <div ref={outer} id={id} inert={!open}>
      <div ref={inner} className={className}>
        {children}
      </div>
    </div>
  );
}
