import cookbook from "./assets/start-cookbook.jpg";
import cortex from "./assets/start-cortex.jpg";
import okf from "./assets/start-okf.jpg";
import playful from "./assets/start-playful.jpg";
import terracotta from "./assets/start-terracotta.jpg";
import hippo from "./assets/start-hippo.jpg";
import type { Texts } from "./i18n/en";

/** A picture for each layout of the viewer; a variant of one's own takes the one of OKF. */
const BACKGROUNDS: Record<string, string> = {
  okf,
  playful,
  hippo,
  cortex,
  cookbook,
  terracotta,
};

/** Former ids of a layout, which a stored choice may still name. */
const FORMER: Record<string, string> = { rhino: "hippo" };

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The page the window shows without a bundle. The buttons ask the main
 * process for the file dialog; a folder or a zip file dropped on the page is
 * handed over by the preload script, as on every page of the app. The
 * picture behind it belongs to the layout the person chose in the viewer.
 * The pictures were made with Magnific and are built into the page as data
 * addresses.
 */
export function startPage(t: Texts, layout: string): string {
  const background = BACKGROUNDS[FORMER[layout] ?? layout] ?? okf;
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>OKF Viewer</title>
<style>
  :root { font-family: -apple-system, system-ui, sans-serif; color: #1d1f24; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: #6b4a33 url("${background}") center / cover no-repeat;
  }
  main {
    max-width: 34rem; margin: 2rem; padding: 2.75rem 3rem; text-align: center;
    background: rgba(255, 255, 255, 0.9); border-radius: 1.25rem;
    box-shadow: 0 24px 60px rgba(40, 25, 10, 0.35);
    backdrop-filter: blur(14px) saturate(1.1);
    outline: 2px dashed rgba(60, 45, 30, 0.25); outline-offset: -12px;
  }
  h1 { font-size: 1.9rem; margin: 0 0 0.75rem; letter-spacing: -0.01em; }
  p { line-height: 1.55; color: #3d4048; margin: 0.5rem 0; }
  .buttons { display: flex; gap: 0.75rem; justify-content: center; margin-top: 1.75rem; flex-wrap: wrap; }
  button {
    font: inherit; padding: 0.65rem 1.2rem; border-radius: 0.6rem; cursor: pointer;
    border: 1px solid rgba(60, 45, 30, 0.35); background: rgba(255, 255, 255, 0.7); color: inherit;
  }
  button.primary { background: #1d1f24; border-color: #1d1f24; color: #fff; }
  button:hover { filter: brightness(0.95); }
</style>
</head>
<body>
<main>
  <h1>${escape(t.startTitle)}</h1>
  <p>${escape(t.startText)}</p>
  <p>${escape(t.startDrop)}</p>
  <div class="buttons">
    <button type="button" class="primary" data-choose="directory">${escape(t.chooseFolder)}</button>
    <button type="button" data-choose="zip">${escape(t.chooseZip)}</button>
  </div>
</main>
<script>
  for (const button of document.querySelectorAll("[data-choose]")) {
    button.addEventListener("click", () => window.okfDesktop?.choose(button.dataset.choose));
  }
</script>
</body>
</html>`;
}
