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

window.addEventListener("DOMContentLoaded", async () => {
  const at = (id) => document.getElementById(id);
  const [state, save] = [at("state"), at("save")];
  const form = document.querySelector(".bar form");
  form.addEventListener("change", () => form.requestSubmit());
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
    state.textContent = state.dataset.pages.replace("{n}", String(flow.total));
    document.documentElement.dataset.pages = String(flow.total);
    save.disabled = false;
  } catch (error) {
    console.error(error);
    state.textContent = state.dataset.failed;
  }
});
