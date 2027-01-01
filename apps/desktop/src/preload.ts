/**
 * The preload script of the window. The pages of the viewer need nothing of
 * Node. The start page gets `window.okfDesktop.choose()`, which opens the
 * file dialog of the system for a folder or a zip file. The page of the rules
 * gets `chooseRules()` and `removeRules()`, for the bundle whose rules count
 * for the open one. The print view of a
 * map gets `window.okfDesktop.savePdf()`, which saves it as a PDF file, and
 * `setCookie()`, which keeps its layout in the cookies of the app. On every page a
 * folder or a zip file dropped on the window is opened as the bundle.
 */

import { contextBridge, ipcRenderer, webUtils } from "electron";
import { texts } from "./language";

contextBridge.exposeInMainWorld("okfDesktop", {
  choose: (kind: "directory" | "zip"): Promise<void> =>
    ipcRenderer.invoke("okf:choose", kind === "zip" ? "zip" : "directory"),
  chooseRules: (kind: "directory" | "zip"): Promise<void> =>
    ipcRenderer.invoke("okf:choose-rules", kind === "zip" ? "zip" : "directory"),
  removeRules: (): Promise<void> => ipcRenderer.invoke("okf:remove-rules"),
  savePdf: (title: string): Promise<boolean> => ipcRenderer.invoke("okf:pdf", String(title)),
  setCookie: (line: string): void => ipcRenderer.send("okf:cookie", String(line)),
});

/** Whether a drag carries files from outside the page. */
const carriesFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files") ?? false;

let veil: HTMLElement | null = null;
let depth = 0;

function showVeil(): void {
  if (veil) return;
  veil = document.createElement("div");
  veil.textContent = texts(navigator.language).dropHere;
  veil.setAttribute(
    "style",
    "position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;" +
      "background:rgba(20,20,30,.55);color:#fff;font:600 1.4rem system-ui,sans-serif;" +
      "pointer-events:none;outline:3px dashed #fff;outline-offset:-18px",
  );
  document.body.append(veil);
}

function hideVeil(): void {
  veil?.remove();
  veil = null;
  depth = 0;
}

window.addEventListener("dragenter", (event) => {
  if (!carriesFiles(event)) return;
  event.preventDefault();
  depth += 1;
  showVeil();
});
window.addEventListener("dragover", (event) => {
  if (!carriesFiles(event)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
});
window.addEventListener("dragleave", () => {
  depth -= 1;
  if (depth <= 0) hideVeil();
});
window.addEventListener("drop", (event) => {
  if (!carriesFiles(event)) return;
  event.preventDefault();
  hideVeil();
  const file = event.dataTransfer?.files[0];
  const found = file ? webUtils.getPathForFile(file) : "";
  if (found) ipcRenderer.send("okf:open", found);
});
