"use client";

import { useEffect } from "react";

/**
 * The motion of the welcome page (`src/app/welcome/page.tsx`): chapters
 * appear while scrolling, images shift slightly (`data-welcome-depth`) and
 * carry a light that follows a fine pointer (`data-welcome-light`), a bar
 * shows how far the page is scrolled and the figures count up. The piling
 * cards and the choice of a role move through the styles alone. With `prefers-reduced-motion` only the appearing
 * stays, and at once. Without JavaScript everything is visible, because only
 * the class `welcome-js` on `html` hides anything.
 */
export function WelcomeMotion() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("welcome-js");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanup: Array<() => void> = [];

    const show = (el: Element) => {
      el.classList.add("welcome-shown");
      const figure = el.querySelector<HTMLElement>("[data-welcome-count]");
      if (figure && !calm) countUp(figure);
    };
    const appearing = [...document.querySelectorAll("[data-welcome-appear]")];
    if (calm || !("IntersectionObserver" in window)) {
      appearing.forEach(show);
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            show(e.target);
            observer.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
      );
      appearing.forEach((el) => observer.observe(el));
      cleanup.push(() => observer.disconnect());
    }

    if (!calm) {
      const deep = [...document.querySelectorAll<HTMLElement>("[data-welcome-depth]")];
      let frame = 0;
      const scroll = () => {
        frame = 0;
        const height = window.innerHeight;
        const whole = html.scrollHeight - height;
        html.style.setProperty(
          "--welcome-scroll",
          whole > 0 ? Math.min(1, window.scrollY / whole).toFixed(4) : "0",
        );
        for (const el of deep) {
          const r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > height + 200) continue;
          const middle = r.top + r.height / 2 - height / 2;
          el.style.setProperty(
            "--welcome-y",
            `${(-middle * Number(el.dataset.welcomeDepth)).toFixed(1)}px`,
          );
        }
      };
      const nudge = () => {
        if (!frame) frame = requestAnimationFrame(scroll);
      };
      scroll();
      window.addEventListener("scroll", nudge, { passive: true });
      window.addEventListener("resize", nudge);
      cleanup.push(() => {
        window.removeEventListener("scroll", nudge);
        window.removeEventListener("resize", nudge);
        cancelAnimationFrame(frame);
      });

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        for (const el of document.querySelectorAll<HTMLElement>("[data-welcome-light]")) {
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.setProperty("--welcome-light-x", `${((x + 0.5) * 100).toFixed(1)}%`);
            el.style.setProperty("--welcome-light-y", `${((y + 0.5) * 100).toFixed(1)}%`);
          };
          const leave = () => {
            el.style.removeProperty("--welcome-light-x");
            el.style.removeProperty("--welcome-light-y");
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          cleanup.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        }
      }
    }

    return () => {
      cleanup.forEach((f) => f());
      html.style.removeProperty("--welcome-scroll");
      html.classList.remove("welcome-js");
    };
  }, []);
  return null;
}

/** Counts a figure up from 0 to its value; a 0 counts down from 9. */
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.welcomeCount);
  const start = target === 0 ? 9 : 0;
  const duration = 1200;
  const begin = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - begin) / duration);
    const soft = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(start + (target - start) * soft));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
