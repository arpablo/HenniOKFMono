/**
 * The page that rolls away like paper, on the pictures of a view transition.
 * One leaf is cut along a crease that runs from the right edge to the left,
 * the bottom corner ahead, and the back of the paper lies mirrored beyond it.
 * The names of the pictures stand in `styles.css`.
 */

/** The element whose picture becomes the back of the paper, and the paper under the upper leaf. */
const CURL = "okf-curl";
const PAPER = "okf-curl-paper";
const DURATION = 750;
/** Gradients change in steps, so there are more of them than frames. */
const STEPS = 96;
/** How far the paper reaches beyond the text at the sides. */
const MARGIN = 20;
/** How far the top corner stays behind the bottom one, as a part of the time. */
const LAG = 0.18;

export type Point = readonly [x: number, y: number];

const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/** The leaf at a moment from 0 (flat) to 1 (gone), on a sheet of this size. */
export function curlAt(t: number, width: number, height: number) {
  const top = width * (1 - ease((t - LAG) / (1 - LAG)));
  const bottom = width * (1 - ease(t / (1 - LAG)));
  // The unit normal of the crease, towards the part that has lifted.
  const length = Math.hypot(height, top - bottom);
  const normal: Point = [height / length, (top - bottom) / length];
  const offset = normal[0] * top;
  const mirror = ([x, y]: Point): Point => {
    const d = 2 * (normal[0] * x + normal[1] * y - offset);
    return [x - d * normal[0], y - d * normal[1]];
  };
  const front: Point[] = [
    [0, 0],
    [top, 0],
    [bottom, height],
    [0, height],
  ];
  const back: Point[] = [
    [top, 0],
    mirror([width, 0]),
    mirror([width, height]),
    [bottom, height],
  ];
  /** How far the back reaches from the crease. */
  const reach = Math.max(
    ...[0, height].map((y) => normal[0] * width + normal[1] * y - offset),
    0,
  );
  return { front, back, normal, offset, reach };
}

const px = (value: number) => `${value.toFixed(1)}px`;
const polygon = (points: Point[], [dx, dy]: Point) =>
  `polygon(${points.map(([x, y]) => `${px(x + dx)} ${px(y + dy)}`).join(", ")})`;

/** A gradient across a box, its stops measured from a line with this normal. */
function gradient(
  [nx, ny]: Point,
  offset: number,
  [width, height]: Point,
  stops: [color: string, at: number][],
) {
  const half = (Math.abs(width * nx) + Math.abs(height * ny)) / 2;
  const start = offset - (nx * width + ny * height) / 2 + half;
  const list = stops.map(([color, at]) => `${color} ${px(start + at)}`).join(", ");
  return `linear-gradient(${Math.atan2(nx, -ny).toFixed(4)}rad, ${list})`;
}

const shade = (share: number, other: "black" | "white") =>
  `color-mix(in srgb, var(--color-okf-canvas) ${100 - share}%, ${other})`;
const shadow = (alpha: number) => `rgb(0 0 0 / ${alpha.toFixed(3)})`;

/** Puts the two empty elements on the page, before the browser takes its pictures. */
export function prepareCurl() {
  for (const name of [PAPER, CURL]) {
    if (document.querySelector(`body > .${name}`)) continue;
    const element = document.createElement("div");
    element.className = name;
    element.setAttribute("aria-hidden", "true");
    document.body.append(element);
  }
  // The leaf is made of what lies behind the page, in every layout.
  const paper = document.querySelector<HTMLElement>(`body > .${PAPER}`);
  if (paper) paper.style.background = getComputedStyle(document.body).background;
}

/** Where the picture of this name lies, with the size of its box. */
function box(name: string) {
  const style = getComputedStyle(document.documentElement, `::view-transition-group(${name})`);
  const width = parseFloat(style.width);
  const height = parseFloat(style.height);
  if (!(width > 0 && height > 0)) return undefined;
  const { e: x, f: y } = new DOMMatrix(style.transform === "none" ? "" : style.transform);
  return { x, y, width, height };
}

/**
 * Rolls the old leaf away, or with `back` the new one in. Called once the
 * pictures are there. Call the result when the transition is over: an
 * animation that stays would hold the next picture of the same name too.
 */
export function playCurl(back: boolean) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const name = back ? "okf-leaf-new" : "okf-leaf-old";
  const leaf = box(name);
  const view = box(CURL);
  if (!leaf || !view) return;

  // The sheet is what shows of the leaf: below the header, to the bottom of the window.
  const left = Math.max(0, leaf.x - view.x - MARGIN);
  const right = Math.min(view.width, leaf.x - view.x + leaf.width + MARGIN);
  const bars = document.querySelectorAll(
    "body > header, .okf-shell-header, [data-reading-bar]",
  );
  const top = Math.max(0, ...[...bars].map((bar) => bar.getBoundingClientRect().bottom));
  const width = right - left;
  const height = view.height - top;
  if (width <= 0 || height <= 0) return;

  const size: Point = [view.width, view.height];
  const onView: Point = [left, top];
  const onLeaf: Point = [left + view.x - leaf.x, top + view.y - leaf.y];
  const front: Keyframe[] = [];
  const paperFront: Keyframe[] = [];
  const flap: Keyframe[] = [];
  const below: Keyframe[] = [];
  for (let step = 0; step <= STEPS; step++) {
    const t = back ? 1 - step / STEPS : step / STEPS;
    const curl = curlAt(t, width, height);
    const [nx, ny] = curl.normal;
    const crease = curl.offset + nx * left + ny * top;
    const roll = Math.min(90, curl.reach);
    const lift = Math.min(1, curl.reach / 80);
    front.push({ clipPath: polygon(curl.front, onLeaf) });
    paperFront.push({ clipPath: polygon(curl.front, onView) });
    flap.push({
      clipPath: polygon(curl.back, onView),
      backgroundImage: gradient([-nx, -ny], -crease, size, [
        [shade(26, "black"), 0],
        [shade(11, "black"), roll * 0.18],
        [shade(40, "white"), roll * 0.45],
        [shade(5, "black"), roll],
        [shade(8, "black"), Math.max(roll + 1, curl.reach)],
      ]),
    });
    below.push({
      backgroundImage: gradient(curl.normal, crease, size, [
        // It begins under the back, or a light line would show between the two.
        ["transparent", -5],
        [shadow(0.3 * lift), -5],
        [shadow(0.09 * lift), 26],
        ["transparent", 80],
      ]),
    });
  }
  const root = document.documentElement;
  const running: Animation[] = [];
  const play = (pseudoElement: string, frames: Keyframe[]) =>
    running.push(root.animate(frames, { duration: DURATION, fill: "both", pseudoElement }));
  play(`::view-transition-${back ? "new" : "old"}(${name})`, front);
  play(`::view-transition-new(${PAPER})`, paperFront);
  play(`::view-transition-new(${CURL})`, flap);
  play(`::view-transition-group(${CURL})`, below);
  // The lower leaf would show through a translucent header.
  const lowerName = back ? "okf-leaf-old" : "okf-leaf-new";
  const lower = box(lowerName);
  if (lower) {
    const cut = `inset(${px(Math.max(0, top + view.y - lower.y))} 0 0 0)`;
    play(`::view-transition-group(${lowerName})`, [{ clipPath: cut }, { clipPath: cut }]);
  }
  // Nothing of the paper leaves the sheet.
  const inset = `inset(${px(top)} ${px(view.width - right)} 0 ${px(left)})`;
  play(`::view-transition-group(${CURL})`, [{ clipPath: inset }, { clipPath: inset }]);
  return () => {
    for (const animation of running) animation.cancel();
  };
}
