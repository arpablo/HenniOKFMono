/* global document, navigator, window */
/* The system of the visitor is chosen first, and a button copies the command.
 * Without JavaScript every system can still be chosen and its line selected. */
const agent = navigator.userAgent;
const system = /Windows/.test(agent)
  ? "windows"
  : /Linux|X11/.test(agent) && !/Android/.test(agent)
    ? "linux"
    : "mac";
const choice = document.querySelector(`input[name="system"][value="${system}"]`);
if (choice) choice.checked = true;

for (const panel of document.querySelectorAll(".site-system")) {
  const button = panel.querySelector("button");
  const code = panel.querySelector("code");
  const status = panel.querySelector('[role="status"]');
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = button.dataset.copied;
    } catch {
      window.getSelection().selectAllChildren(code);
      status.textContent = button.dataset.manual;
    }
  });
}
