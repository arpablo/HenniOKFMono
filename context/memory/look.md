# Memory: components and style

## Tailwind CSS 4

- **A package brings its classes with `@source "./"`** (2026-12-06) in
  its style sheet; the path is relative to the style sheet, so Tailwind
  scans the components of the package although they lie in
  `node_modules` or the workspace. Without it a utility used only there
  (`sr-only`) is missing from the CSS of the application.
- **Tokens in `@theme` become utilities too:** `--color-okf-muted` gives
  `text-okf-muted`. Tailwind 4 writes only the variables that are used
  into `:root` unless `@theme static` is set; the rules read them with
  `var()`, which counts as use.
- **`react-dom/server` orders attributes as written:** `checked` comes
  before `value` when `defaultChecked` is set; a test matches attributes
  one by one, not as a string.

- **A removed style sheet stays in the cache of Turbopack** (2026-12-24):
  after a layout was deleted and its `@import` was gone from
  `src/app/layouts.css`, `next build` still failed with "Can't resolve"
  on its `layout.css`. Deleting `apps/bundle-viewer/.next` mended it. The
  development server took the same change without it.
- **Font files in a package** (2026-12-07): `url("../fonts/...")` in a
  style sheet of a package that the application imports with `@import` is
  rewritten by `@tailwindcss/postcss` relative to the style sheet of the
  application; Next.js (Turbopack) then copies the woff2 files to
  `.next/static/media` and the CSS names them there. No copy into
  `public/` is needed.
- **`prose` beats `@layer components`** (2026-12-08): the typography
  plugin lies in the layer `utilities`, later than `components`, so its
  rules win over a rule of `.okf-content` in `components` whatever the
  specificity: backticks around inline code, its own colour on links. The
  rules of the body therefore stand outside every layer, where they beat
  every layer.
- **Axe and a fade-in** (2026-12-08): measured during the animation, a
  text with a rising opacity fails the contrast. The browser tests set
  reduced motion before axe; the animation of `okf-toc-appear` then stops.
- **A focus set by a script can show its frame** (2026-12-29): whether
  `:focus-visible` holds after `element.focus()` is up to the browser.
  Chromium frames the button when the page has just been loaded, and not
  after a click within the application. Move the focus to a heading with
  `tabIndex={-1}` and `outline-none` instead of a control.
- **Sigma.js 4 labels take no events by default** (2026-12-08): with
  `nodeLabelEvents: "extend"` a hover or click on a label counts as one on
  its node (`clickNode`, `enterNode`); `labelCursor` sets the pointer over
  the label.
- **A variable used only in a rule must stand in `@theme`** or a block of
  its own; `tests/styles.test.ts` fails on a `var()` of the shared sheet
  whose token is not defined there.

## Style variants

- **The script before the first paint** (2026-12-07) is a `<script src>`
  in `<head>` of the layout, not inline: the server writes its content
  with only checked values, and `html` carries
  `suppressHydrationWarning`, because the script sets attributes React
  did not render.
- **The editor needs the browser:** it reads the colours of the base from
  computed styles (any CSS colour, oklch too, to hex through a canvas), so
  it is loaded with `next/dynamic` and `ssr: false`; rendered on the
  server, `document` is missing and the page answers 500.
- **A choice changes every page for every test.** With `fullyParallel`
  the browser tests of the variants run in a project of their own that
  depends on all others, and restore OKF in `afterAll`.
- **The menu of the account is a `<details>`;** Playwright finds its
  `<summary>` by class, not by the role button.

## Trying components in a browser

- **Turbopack does not compile outside its root** (2026-12-06): a
  throwaway Next.js application in a directory outside the repository,
  with `node_modules` as a link, fails with "Could not find the Next.js
  package". It builds inside the repository, in a folder under `apps/`
  without `package.json` (so npm does not take it as a workspace), with
  `transpilePackages` for the `@okfmono` packages and
  `serverExternalPackages: ["better-sqlite3"]`. Remove the folder after.
- **WebGL in headless Chromium:** Sigma.js draws with
  `--use-gl=swiftshader --enable-unsafe-swiftshader`.
- **`next/navigation` hooks outside a router:** `usePathname()` renders on
  the server without one, so `ImageViewer` and the closed `LocalGraph`
  render in Vitest; `useRouter()` throws there, so `GraphCanvas` is not
  rendered in Vitest.
- **npm 11 warns about install scripts** it did not run
  (`@parcel/watcher` of the Tailwind CLI); the tests run all the same.

## Checking a layout (2026-12-13)

Use `OKF_STYLE=<id>` on a test instance without a saved choice. A saved
layout takes precedence. Check section links in a short viewport so the
first heading can scroll into the upper third of the screen.

## Mobile navigation and search (2026-12-13)

- Two manuals can have identical page titles and differ only at the end of
  their bundle names. Test long names at 320 pixels and keep the source
  in the accessible name of each result.
- The welcome cookie fixture is scoped to localhost. A test server on a
  different host needs a matching cookie domain in its test copy.

## A page that turns (2026-12-29)

- **React names only the outermost elements of a view that enters or
  leaves.** The page inside gets its own name from the style sheet, while
  `:active-view-transition-type()` holds. The old and the new page need two
  names, or the browser moves one picture from the old place to the new
  one. `TurnLink` marks the old page with `data-leaves` for that.
- **`onEnter` of `ViewTransition` runs when the pictures are ready,** before
  the first frame. There `page-curl.ts` animates them with `pseudoElement`.
  A listener on `transition.ready` set before React's sees none of these
  animations yet, so a test looks a frame later.
- **An animation with `pseudoElement` and `fill: "both"` outlives its
  transition** and takes hold of the next picture of the same name. The
  function `onEnter` returns cancels it when the transition is over.
- **The type of a transition holds before the pictures are taken.** An element
  it shows stands on the live page for a frame or two, so the paper lies
  behind the page with `z-index: -1`.
- **A tall page is cut in the window, not in its own box.** The place of a
  picture comes from the computed style of `::view-transition-group()`.
- **Gradients change in steps between keyframes,** `clip-path` does not. The
  shadow beside the crease therefore begins five pixels under the back of the
  paper, or a light line shows between the two.
