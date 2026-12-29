import type { Texts } from "./i18n/en";

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The page the window shows without a bundle. The buttons ask the main
 * process for the file dialog; a folder or a zip file dropped on the page is
 * handed over by the preload script, as on every page of the app.
 */
export function startPage(t: Texts): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>OKF Viewer</title>
<style>
  :root { color-scheme: light dark; font-family: -apple-system, system-ui, sans-serif; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; }
  main { max-width: 34rem; padding: 3rem; text-align: center; border: 2px dashed #9995; border-radius: 1rem; }
  h1 { font-size: 1.8rem; margin: 0 0 0.75rem; }
  p { line-height: 1.5; opacity: 0.8; }
  .buttons { display: flex; gap: 0.75rem; justify-content: center; margin-top: 1.5rem; }
  button { font: inherit; padding: 0.6rem 1.1rem; border-radius: 0.5rem; border: 1px solid #9997; background: transparent; cursor: pointer; }
  button:hover { background: #9992; }
</style>
</head>
<body>
<main>
  <h1>${escape(t.startTitle)}</h1>
  <p>${escape(t.startText)}</p>
  <p>${escape(t.startDrop)}</p>
  <div class="buttons">
    <button type="button" data-choose="directory">${escape(t.chooseFolder)}</button>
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
