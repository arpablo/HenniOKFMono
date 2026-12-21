/**
 * The preload script of the window. The pages of the viewer need nothing
 * of Node; they get only `window.okfDesktop.choose()`, which opens the file
 * dialog of the system for a folder or a zip file and gives its path, or
 * null when the person cancels.
 */

import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("okfDesktop", {
  choose: (kind: "directory" | "zip"): Promise<string | null> =>
    ipcRenderer.invoke("okf:choose", kind === "zip" ? "zip" : "directory"),
});
