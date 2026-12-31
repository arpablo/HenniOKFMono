/* global document, window, console */

/**
 * Lays out the book of the print view (`src/lib/print-document.ts`) in pages
 * with Paged.js and opens the dialog to print, or in the desktop app the
 * dialog to save the PDF file. Paged.js stands in a script of
 * its own, which runs after this one and must not start by itself.
 */
window.PagedConfig = { auto: false };

/**
 * Waits for the fonts and images of the book. A page is filled by measuring
 * its content; an image or font that comes later would push the last lines
 * out of the page. One that cannot be loaded does not stop the book.
 */
function loaded(content) {
  const images = [...content.querySelectorAll("img")].map((image) => {
    image.loading = "eager";
    return image.decode();
  });
  const fonts = [...document.fonts].map((font) => font.load());
  return Promise.allSettled([...images, ...fonts]);
}

/**
 * Takes the space above the first line of a page away. A page is filled as if
 * a margin ended at the break, which Chromium also draws that way; WebKit
 * keeps the margin and pushes the last lines out of the page. It also draws
 * the number of a list item again where the item goes on, in a line of its own
 * when an image follows. The title page places its text with a margin and keeps it.
 */
function trimTop(page) {
  let element = page.querySelector(".book");
  while (element && !element.matches(".title")) {
    element.style.marginTop = "0";
    if (element.matches("li[data-split-from]")) element.style.listStyleType = "none";
    const { display, paddingTop, borderTopWidth } = window.getComputedStyle(element);
    if (!/^(block|list-item)$/.test(display)) return;
    if (parseFloat(paddingTop) > 0 || parseFloat(borderTopWidth) > 0) return;
    const first = [...element.childNodes].find(
      (node) => node.nodeType === 1 || (node.nodeType === 3 && node.data.trim()),
    );
    element = first?.nodeType === 1 ? first : null;
  }
}

/** Keeps the layout for the next map, in this browser only; the server reads the cookie. */
function remember(query, seconds) {
  const secure = window.location.protocol === "https:" ? ";secure" : "";
  const line = `okf-print=${encodeURIComponent(query)};path=/bundles;max-age=${seconds};samesite=lax${secure}`;
  // The desktop app keeps its cookies itself.
  if (window.okfDesktop?.setCookie) window.okfDesktop.setCookie(line);
  else document.cookie = line;
}

window.addEventListener("DOMContentLoaded", async () => {
  const at = (id) => document.getElementById(id);
  const [state, save] = [at("state"), at("save")];
  const form = document.querySelector(".bar form");
  const more = at("more");
  more.open = window.sessionStorage.getItem("okf-print-more") === "1";
  more.addEventListener("toggle", () =>
    window.sessionStorage.setItem("okf-print-more", more.open ? "1" : "0"),
  );
  form.addEventListener("change", () => form.requestSubmit());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Of a checkbox and the 0 before it the last one counts.
    const values = new Map(new window.FormData(form));
    if (values.get("margins") !== "own") {
      for (const side of ["top", "bottom", "inner", "outer"]) values.delete(side);
    }
    const query = new window.URLSearchParams([...values]).toString();
    remember(query, 365 * 24 * 3600);
    window.location.replace(`${window.location.pathname}?${query}`);
  });
  at("reset")?.addEventListener("click", () => {
    remember("", 0);
    window.location.replace(window.location.pathname);
  });
  // The desktop app saves the PDF file itself; a browser opens its dialog to print.
  save.addEventListener("click", () =>
    window.okfDesktop?.savePdf ? window.okfDesktop.savePdf(document.title) : window.print(),
  );
  try {
    const css = at("book-styles").textContent;
    // A template is inert: only a copy in this document loads its images.
    const content = document.importNode(at("book").content, true);
    await loaded(content);
    const preview = new window.Paged.PagedPreview();
    const flow = await preview.preview(
      content,
      [{ css, cssBaseURL: document.baseURI }],
      at("pages"),
    );
    // The style sheet of the page writes this number into the footer.
    document.querySelectorAll("paged-page").forEach((page, index) => {
      page.style.setProperty("--okf-page", `"${index + 1}"`);
      trimTop(page);
    });
    state.textContent = state.dataset.pages.replace("{n}", String(flow.total));
    document.documentElement.dataset.pages = String(flow.total);
    save.disabled = false;
  } catch (error) {
    console.error(error);
    state.textContent = state.dataset.failed;
  }
});
