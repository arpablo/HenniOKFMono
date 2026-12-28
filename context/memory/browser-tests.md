# Memory: browser tests

## 2026-12-22. Scrolling in a browser test

- **A click on a button that is away or moving scrolls the page.** On a
  narrow screen the reading bar leaves while the page scrolls down and
  glides back. Playwright scrolls such a button into view, and a sticky
  element is reached only at the top of the page. The test scrolls up first
  and sets `reducedMotion: "reduce"`, so that the bar stands at once.
- **Two calls of `scrollTo()` in one frame are one scroll event.** A script
  that watches the direction sees no movement. Wait for a frame between them.
- **`git http-backend` speaks CGI:** the variables of the request in its
  environment, the headers of the answer before the first empty line, with
  the status as `Status:`. It needs `GIT_HTTP_EXPORT_ALL` and passes the
  protocol on through `GIT_PROTOCOL`.
- **The browsers of Playwright cannot be loaded in every cloud container.**
  Firefox and WebKit then run only on GitHub (`long.yml`, by hand).
- **Firefox without a GPU has no WebGL**, and the graph shows its list
  instead. It draws in software with the setting `webgl.force-enabled` and a
  display, also a virtual one, even when it runs headless.
- **Firefox can refuse a new WebGL context for a moment** (2026-12-28,
  "Exhausted GL driver options") when another graph gave its own back just
  before. The graph then showed only its list, and the release of 0.4.0
  failed at "the graphs of a page stand beside the contents". `GraphCanvas`
  tries again now (determination LW).
- **`clientWidth` of an inline element is 0.** In Chromium its `scrollWidth`
  is 0 as well, so a comparison of the two always holds there and tests
  nothing. Measure the block around it.
- **WebKit breaks off `page.goto()` while `router.refresh()` still runs.**
- **A test can come before the hydration** (2026-12-27). `page.goto()` ends
  at the load event, and React may take over the page later. Until then a
  click on a form sends the form itself, a key opens nothing, and a changed
  `data-style` changes no picture. Three tests failed that way in WebKit at
  the release of 0.3.0. Wait with `hydrated()` of `e2e/accounts.ts`, or for
  what the page shows only afterwards.

## Browser checks for settings (2026-12-13)

Use localhost as the browser origin for the virtual passkey test. The
loopback IP works for ordinary navigation but WebAuthn rejects the IP
as a relying party domain. For layout publication tests, check the
server response or a separate guest session as well as the admin tab.

## Featured bundle tests (2026-12-13)

Changing the featured bundle affects every session. Keep the browser
test with the serial layout tests. Check that the selected title fits
on a phone as well as checking the width of the document.

## 2026-12-20. Tests that read the examples

A test that reads `examples/` must not pin what an edit of an example
moves, such as a line number. Count it from the file instead. The check
on `main` failed because one line of front matter added to the fina
bundles moved an embed in `mcp.test.ts` from line 21 to line 22. Run
`npm run check` before pushing a change of `examples/`.

## Names with a number (2026-12-23)

- **Another test can change a name at the same time.** The button "Comment
  on the whole concept" ends with the number of open comments, such as
  "(21)". A test that asked for the exact name failed whenever a parallel
  test had commented on the same page. Allow the number in the pattern.
