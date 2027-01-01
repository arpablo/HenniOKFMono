import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { AS_ADMIN, hydrated } from "./accounts";

/** Every page passes axe with the rules of WCAG 2.1 AA. */
async function accessible(page: Page) {
  // Next.js streams the metadata after the body: the title may come later than the page.
  await expect(page).toHaveTitle(/\S/);
  // The contents fade in; without motion axe sees their final colours.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}

test.describe("the start page", () => {
  test("shows the folders of the top level and the bundles in no folder", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Workshop Library");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Workshop Library");
    const folders = page.getByRole("list", { name: "Folders" });
    await expect(folders.getByRole("listitem")).toHaveCount(2);
    await expect(folders.getByRole("link", { name: /Garden/ })).toContainText("1 bundle");
    await expect(folders.getByRole("link", { name: /Machines/ })).toContainText("1 folder");
    const bundles = page.getByRole("list", { name: "Bundles" });
    await expect(bundles.getByRole("listitem")).toHaveCount(2);
    await expect(bundles.getByRole("link", { name: /Acme Retail/ })).toBeVisible();
    await expect(bundles.getByRole("link", { name: /Workshop Words/ })).toBeVisible();
    await accessible(page);
  });

  test("names what a folder holds and shows its image or the folder photo", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page.locator('[data-folder="machines"]')).toContainText("Lamps");
    // A folder shows its own image or the photo of a folder, nothing else.
    await expect(page.locator('[data-folder="machines"] img')).toHaveAttribute(
      "src",
      /^\/_next\/static\/media\/folder\.[^/]+\.webp$/,
    );
    const garden = page.locator('[data-folder="garden"] img');
    await expect(garden).toHaveAttribute("src", /^\/folder-image\/garden\?v=/);
    await expect(garden).toHaveAttribute("alt", "");
    const src = (await garden.getAttribute("src"))!;
    const image = await request.get(src);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    expect(image.headers()["cache-control"]).toContain("immutable");
    expect((await request.get("/folder-image/machines")).status()).toBe(404);
    // A bundle without a cover image shows its initials over the picture of the layout.
    await expect(page.locator('[data-bundle="okf-acme-retail"] img')).toHaveClass(
      /okf-picture--bundle-tile/,
    );
    await expect(page.locator('[data-bundle="okf-acme-retail"] .okf-cover__art')).toHaveText(
      "AR",
    );
  });

  test("has no search field of its own: the bar carries the search", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".okf-masthead")).toBeVisible();
    await expect(page.locator(".okf-masthead form")).toHaveCount(0);
    await expect(page.locator("#home-q")).toHaveCount(0);
  });
});

test.describe("the size of the tiles", () => {
  const columns = (page: Page) =>
    page
      .getByRole("list")
      .and(page.locator(".okf-tiles"))
      .first()
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);

  test("shrinks with the slider and stays on other pages and after a reload", async ({
    page,
  }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: "Size of the tiles" });
    await hydrated(slider);
    await expect(slider).toHaveValue("4");
    expect(await columns(page)).toBe(3);
    // The size until now is the largest.
    await slider.press("ArrowRight");
    expect(await columns(page)).toBe(3);
    await slider.press("ArrowLeft");
    await expect.poll(() => columns(page)).toBe(4);
    await slider.press("Home");
    await expect.poll(() => columns(page)).toBe(7);
    await accessible(page);
    await page.getByRole("link", { name: /Machines/ }).click();
    await expect(page).toHaveURL(/\/folders\/machines$/);
    await expect(slider).toHaveValue("0");
    expect(await columns(page)).toBe(7);
    await slider.press("End");
    await expect.poll(() => columns(page)).toBe(3);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(slider).toHaveValue("4");
    await slider.press("ArrowLeft");
    await page.reload();
    await expect(slider).toHaveValue("3");
    expect(await columns(page)).toBe(4);
  });

  test("offers three sizes on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const slider = page.getByRole("slider", { name: "Size of the tiles" });
    await hydrated(slider);
    await expect(slider).toHaveAttribute("max", "2");
    expect(await columns(page)).toBe(1);
    await slider.press("Home");
    await expect.poll(() => columns(page)).toBe(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});

test.describe("folders", () => {
  test("lead down to a bundle and show the way back", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Machines/ }).click();
    await expect(page).toHaveURL(/\/folders\/machines$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Machines");
    await accessible(page);
    await page.getByRole("link", { name: /Lamps/ }).click();
    const way = page.getByRole("navigation", { name: "Way to this folder" });
    await expect(way.getByRole("link")).toHaveText(["Start", "Machines"]);
    await page.getByRole("link", { name: /Lamp Manual/ }).click();
    await expect(page).toHaveURL(/\/bundles\/lamp-manual$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lamp Manual");
    // The start page of the bundle shows the way to it through its folders.
    const place = page.getByRole("navigation", { name: "Where the bundle stands" });
    await expect(place.getByRole("link")).toHaveText(["Library", "Machines", "Lamps"]);
    // A reading page leads its breadcrumb with the same way.
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    const crumbs = page.getByRole("navigation", { name: "Location in the bundle" });
    await expect(crumbs.getByRole("link").first()).toHaveText("Library");
    await expect(crumbs.getByRole("link", { name: "Lamps" })).toHaveAttribute(
      "href",
      "/folders/lamps",
    );
  });

  test("an unknown folder or bundle is 404", async ({ page }) => {
    expect((await page.goto("/folders/nowhere"))?.status()).toBe(404);
    expect((await page.goto("/bundles/nowhere"))?.status()).toBe(404);
    expect((await page.goto("/bundles/lamp-manual/read/no/page"))?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This page does not exist in this viewer.",
    );
  });
});

test.describe("reading a bundle", () => {
  test("a page with trust, image, links and its connections", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Set up the lamp");
    await expect(page.locator("article .okf-badges")).toContainText("Human-reviewed");
    const image = page.locator(".okf-content img.okf-image");
    await expect(image).toHaveAttribute("src", /^\/media\/lamp-manual\/images\/lamp\.svg\?v=/);
    // The key works only once the page is hydrated, which gives the image this class.
    await expect(image).toHaveClass(/okf-image--enlargeable/);
    await image.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(image).toBeFocused();
    await page.getByRole("button", { name: "Page details" }).click();
    const panel = page.getByRole("dialog", { name: "Page details" });
    await panel.getByRole("tab", { name: "Connections" }).click();
    await expect(panel.getByRole("link", { name: "Graph of this page" })).toBeVisible();
    await accessible(page);
    await page.keyboard.press("Escape");
    await page.locator(".okf-content").getByRole("link", { name: "care for the lamp" }).click();
    await expect(page).toHaveURL(/\/bundles\/lamp-manual\/read\/guide\/care$/);
  });

  test("the graph of a bundle, and the choice of another", async ({ page }) => {
    await page.goto("/bundles/okf-acme-retail");
    await page.getByRole("link", { name: "Graph of the bundle" }).first().click();
    await expect(page).toHaveURL(/\/graph\?bundle=okf-acme-retail$/);
    const canvas = page.locator(".okf-graph__canvas");
    await expect(canvas.locator("canvas").first()).toBeVisible();
    await expect(canvas).toHaveAttribute("aria-label", /Graph of \d+ pages/);
    await accessible(page);
    await page.locator('select[name="bundle"]').selectOption({ label: "Lamp Manual" });
    await page.getByRole("button", { name: "Show" }).click();
    await expect(page).toHaveURL(/bundle=lamp-manual/);
    // Each box takes effect at once, without a button.
    await expect(page.getByRole("button", { name: "Apply" })).toHaveCount(0);
    await page.getByLabel("Index files").uncheck();
    await expect(page).toHaveURL(/bundle=lamp-manual&index=hide$/);
    await expect(page.getByLabel("Log", { exact: true })).toBeChecked();
    await page.getByLabel("Log", { exact: true }).uncheck();
    await expect(page).toHaveURL(/bundle=lamp-manual&index=hide&log=hide$/);
    await page.getByLabel("Index files").check();
    await expect(page).toHaveURL(/bundle=lamp-manual&log=hide$/);
    await expect(page.getByLabel("Index files")).toBeChecked();
    await expect(page.locator(".okf-graph-list__table")).toContainText("Care for the lamp");
  });

  test("the graph is drawn although the browser first refuses WebGL", async ({ page }) => {
    // As Firefox does for a moment after another graph gave its context back.
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      let refused = false;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        ...args: unknown[]
      ) {
        if (args[0] === "webgl2" && !refused) {
          refused = true;
          document.documentElement.dataset.webglRefused = "true";
          return null;
        }
        return Reflect.apply(real, this, args);
      } as typeof real;
    });
    await page.goto("/graph?bundle=lamp-manual");
    await expect(page.locator(".okf-graph__canvas canvas").first()).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-webgl-refused", "true");
    await expect(page.locator(".okf-graph__failed")).toHaveCount(0);
  });

  test("the graph in the header opens a bundle", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Explore" }).click();
    await page.getByRole("banner").getByRole("link", { name: "Graph" }).click();
    await expect(page).toHaveURL(/\/graph$/);
    await expect(page.locator(".okf-graph__canvas canvas").first()).toBeVisible();
  });

  test("Explore in the header gathers graph, tags and types", async ({ page }) => {
    await page.goto("/");
    const explore = page.getByRole("banner").getByRole("button", { name: "Explore" });
    await expect(page.getByRole("banner").getByRole("link", { name: "Tags" })).toBeHidden();
    await explore.click();
    await expect(explore).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("banner").getByRole("link", { name: "Types" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(explore).toHaveAttribute("aria-expanded", "false");
    await expect(explore).toBeFocused();
  });

  test("files of a bundle are served only when listed", async ({ request }) => {
    const svg = await request.get("/media/lamp-manual/images/lamp.svg");
    expect(svg.status()).toBe(200);
    expect(svg.headers()["content-security-policy"]).toContain("sandbox");
    for (const path of [
      "/media/garden-guide/images/lamp.svg",
      "/media/lamp-manual/guide/setup.md",
      "/media/nowhere/a.png",
    ]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
    expect(
      (await request.get("/api/graph?bundle=nowhere&page=" + "0".repeat(32))).status(),
    ).toBe(404);
  });
});

test.describe("reading a bundle in detail", () => {
  const R = "/bundles/lamp-manual/read";

  test("the start page of a bundle leads to its contents and holds its tools", async ({
    page,
  }) => {
    await page.goto("/bundles/lamp-manual");
    const home = page.locator("[data-bundle-home]");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lamp Manual");
    for (const name of ["Graph", "Tags", "Types", "Findings"])
      await expect(
        home.getByRole("link", { name: `${name} of the bundle`, exact: true }),
      ).toBeVisible();
    await expect(home.locator("[data-bundle-findings]")).toContainText("Conformant");
    // The cover stands beside the head, and a guest has no switch.
    await expect(home.locator("[data-bundle-cover] > *")).toHaveCount(1);
    await expect(home.locator("[data-feature-toggle]")).toHaveCount(0);
    await accessible(page);
    // The head leads into the pages, the contents name the chapters.
    await expect(home.locator("[data-bundle-contents]")).toContainText("Guide");
    await home.locator("[data-bundle-read]").click();
    await expect(page).toHaveURL(/\/bundles\/lamp-manual\/read$/);
    // Every page leads back to the start page, the root page too.
    await expect(
      page
        .getByRole("navigation", { name: "Location in the bundle" })
        .getByRole("link", { name: "Lamp Manual" }),
    ).toHaveAttribute("href", "/bundles/lamp-manual");
    // No block stands above the contents: the breadcrumb leads to the bundle.
    await expect(page.getByRole("navigation", { name: "This bundle" })).toHaveCount(0);
    // The tools of the bundle no longer stand beside the contents.
    await expect(page.locator(".okf-bundle-tools")).toHaveCount(0);
  });

  test("the root page of a bundle is its root index with the contents", async ({ page }) => {
    await page.goto(R);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lamp Manual");
    const toc = page.getByRole("navigation", { name: "Contents" });
    // Only the section of the current page stands open; the others fold.
    await expect(toc.getByRole("link", { name: "Set up the lamp" })).toBeHidden();
    await toc.locator("summary").filter({ hasText: "Guide" }).click();
    await expect(toc.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await accessible(page);
  });

  test("a page with breadcrumb, contents and the pages that link to it", async ({ page }) => {
    await page.goto(`${R}/guide/setup`);
    await expect(
      page.getByRole("navigation", { name: "Location in the bundle" }),
    ).toContainText("Guide");
    await expect(page.locator(".okf-content")).toContainText("Fit the shade until it clicks.");
    await expect(
      page.getByRole("navigation", { name: "Contents" }).locator('[aria-current="page"]'),
    ).toHaveText("Set up the lamp");
    await page.locator(".okf-content").getByRole("link", { name: "care for the lamp" }).click();
    await expect(page).toHaveURL(/\/read\/guide\/care$/);
    // The details, among them the pages that link here, stand in the panel of the page.
    await expect(page.locator(".okf-linked-from")).toBeHidden();
    await page.getByRole("button", { name: "Page details" }).click();
    const panel = page.getByRole("dialog", { name: "Page details" });
    await expect(panel.getByRole("tab", { name: "Overview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(panel.locator(".okf-head")).toContainText("Keywords");
    await expect(panel.locator(".okf-linked-from")).toBeHidden();
    await panel.getByRole("tab", { name: "Overview" }).press("ArrowRight");
    await expect(panel.getByRole("tab", { name: "Connections" })).toBeFocused();
    await expect(panel.locator(".okf-linked-from")).toBeVisible();
    await expect(panel.locator(".okf-linked-from")).toContainText("Set up the lamp");
    await page.keyboard.press("End");
    await expect(panel.locator(".okf-front-matter")).toBeVisible();
    await page.keyboard.press("Home");
    await accessible(page);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(page.getByRole("button", { name: "Page details" })).toBeFocused();
  });

  test("a footnote to a source opens the panel at the source", async ({ page }) => {
    await page.goto("/bundles/okf-acme-retail/read/metrics/revenue");
    await page.locator('a[href="#source-revenue-policy"]').click();
    const panel = page.getByRole("dialog", { name: "Page details" });
    await expect(panel.locator("#source-revenue-policy")).toBeInViewport();
    await page.keyboard.press("Escape");
    await page.locator("article .okf-badge--tier").click();
    await expect(panel.locator("#okf-provenance")).toHaveAttribute("open", "");
  });

  test("the panel of the page is pinned as a column on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(`${R}/guide/setup`);
    await page.getByRole("button", { name: "Page details" }).click();
    await page.getByRole("button", { name: "Pin" }).click();
    const column = page.locator('[data-page-panel-mode="pinned"] aside');
    await expect(column).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Page details" })).toHaveCount(0);
    // The text keeps its room beside the column.
    const article = await page.locator("article").boundingBox();
    expect(article!.width).toBeGreaterThanOrEqual(640);
    await column.getByRole("tab", { name: "Connections" }).click();
    const graphLink = column.getByRole("link", { name: "Graph of this page" });
    await expect(graphLink).toHaveAttribute("href", /\/guide\/setup\?graph=page$/);
    // Another page: still pinned, still on "Connections", now those of that page.
    await page.locator(".okf-content").getByRole("link", { name: "care for the lamp" }).click();
    await expect(page).toHaveURL(/\/read\/guide\/care$/);
    await expect(column.getByRole("tab", { name: "Connections" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(graphLink).toHaveAttribute("href", /\/guide\/care\?graph=page$/);
    await column.getByRole("tab", { name: "Overview" }).click();
    await accessible(page);
    await column.getByRole("button", { name: "Unpin" }).click();
    await expect(page.locator('[data-page-panel-mode="closed"]')).toHaveCount(1);
  });

  test("a deprecated page names its replacement", async ({ page }) => {
    await page.goto(`${R}/old-setup`);
    await expect(page.locator(".okf-banner")).toContainText("Set up the lamp");
    await accessible(page);
  });

  test("the graphs of a page stand beside the contents", async ({ page }) => {
    await page.goto(`${R}/guide/setup`);
    await page.getByRole("button", { name: "Page details" }).click();
    const panel = page.getByRole("dialog", { name: "Page details" });
    await panel.getByRole("tab", { name: "Connections" }).click();
    await panel.getByRole("link", { name: "Graph of this page" }).click();
    await expect(page).toHaveURL(/\/guide\/setup\?graph=page$/);
    await expect(panel).toBeHidden();
    const canvas = page.locator(".okf-graph__canvas");
    await expect(canvas.locator("canvas").first()).toBeVisible();
    const toc = page.getByRole("navigation", { name: "Contents" });
    await expect(toc.locator('[aria-current="page"]')).toHaveText("Set up the lamp");
    await accessible(page);
    // It ends within the window, and takes the width the contents give up.
    const box = (await canvas.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.getByRole("button", { name: "collapse" }).click();
    await expect
      .poll(async () => (await canvas.boundingBox())!.width)
      .toBeGreaterThan(box.width + 150);
    await expect
      .poll(() =>
        canvas.evaluate(
          (el: HTMLElement) => el.offsetWidth - el.querySelector("canvas")!.clientWidth,
        ),
      )
      .toBe(0);
    const one = Number(await canvas.getAttribute("data-graph-nodes"));
    await page.getByLabel("Two steps").check();
    await expect
      .poll(async () => Number(await canvas.getAttribute("data-graph-nodes")))
      .toBeGreaterThanOrEqual(one);
    // The whole bundle: the contents stay folded, the choice stays on this page.
    await page.getByRole("link", { name: "Graph of the whole bundle" }).click();
    await expect(page).toHaveURL(/\/guide\/setup\?graph=bundle$/);
    await expect(page.getByRole("button", { name: "Show contents" })).toBeVisible();
    await page.getByLabel("Index files").uncheck();
    await expect(page).toHaveURL(/\/guide\/setup\?graph=bundle&index=hide$/);
    await expect(canvas.locator("canvas").first()).toBeVisible();
    await page.locator(".okf-graph-list summary").click();
    await expect(page.locator(".okf-graph-list__table")).toContainText("Care for the lamp");
    await page.getByRole("link", { name: "Back to the page" }).click();
    await expect(page).toHaveURL(/\/guide\/setup$/);
    await expect(page.locator(".okf-content")).toBeVisible();
    // The panel is as it was left.
    await expect(panel.getByRole("tab", { name: "Connections" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("the search answers a whole question and says so", async ({ page }) => {
    await page.goto("/search?q=" + encodeURIComponent("How do I set up the zzzabsent shade?"));
    const hits = page.getByRole("list", { name: "Results" });
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await expect(
      page.getByText("Pages that hold some of the words follow them."),
    ).toBeVisible();
    await page.goto("/search?q=shade");
    await expect(page.getByText("Pages that hold some of the words follow them.")).toHaveCount(
      0,
    );
  });

  test("the search corrects a misspelled word and says so", async ({ page }) => {
    await page.goto("/search?q=shaed");
    await expect(
      page.getByText("No page holds “shaed”. The search looked for “shade”."),
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Results" }).getByRole("link").first(),
    ).toBeVisible();
    await page.goto("/search?q=shade");
    await expect(page.getByText("The search looked for")).toHaveCount(0);
  });

  test("the search filters by type", async ({ page }) => {
    await page.goto("/search?q=shade");
    const hits = page.getByRole("list", { name: "Results" });
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await expect(page.locator(".okf-result-count")).toHaveText(/results? in all bundles/);
    // The filters stand behind "Filter".
    await expect(page.getByLabel("Type")).toBeHidden();
    await page.getByText("Filter", { exact: true }).click();
    await page.getByLabel("Type").selectOption("Task");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/type=Task/);
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    const active = page.getByRole("list", { name: "Active filters" });
    await expect(page.getByText("Filter (1)")).toBeVisible();
    await accessible(page);
    await active.getByRole("link", { name: "Remove the filter Type: Task" }).click();
    await expect(page).not.toHaveURL(/type=/);
    await expect(active).toHaveCount(0);
  });

  test("a search without hits offers to look more widely", async ({ page }) => {
    await page.goto("/search?q=revenue&bundle=lamp-manual");
    await expect(page.locator(".okf-result-count")).toHaveText(
      "No results for “revenue” in Lamp Manual.",
    );
    await page.getByRole("link", { name: /^Search all bundles: \d+ results?$/ }).click();
    await expect(page).toHaveURL(/\/search\?q=revenue$/);
    await expect(
      page.getByRole("list", { name: "Results" }).locator(".okf-hit").first(),
    ).toBeVisible();
    await page.goto("/search?q=lamp&status=deprecated");
    await page.getByRole("link", { name: /^Search without filters: \d+ results?$/ }).click();
    await expect(page).toHaveURL(/\/search\?q=lamp$/);
    await accessible(page);
  });
});

test.describe("tags", () => {
  test("the cloud of every bundle, of one and of a folder", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Explore" }).click();
    await page.getByRole("banner").getByRole("link", { name: "Tags" }).click();
    await expect(page).toHaveURL(/\/tags$/);
    const cloud = page.getByRole("navigation", { name: "Tag cloud" });
    await expect(cloud.getByRole("link", { name: /^finance/ })).toBeVisible();
    await expect(cloud.getByRole("link", { name: /^water/ })).toBeVisible();
    await accessible(page);
    await page.locator('select[name="bundle"]').selectOption({ label: "Garden Guide" });
    await page.getByRole("button", { name: "Show" }).click();
    await expect(page).toHaveURL(/\/tags\?bundle=garden-guide$/);
    await expect(cloud.getByRole("link")).toHaveCount(2);
    await cloud.getByRole("link", { name: /^water/ }).click();
    await expect(page).toHaveURL(/\/tags\/water\?bundle=garden-guide$/);
    await expect(page.getByRole("list", { name: "Pages with the tag water" })).toContainText(
      "Water the beds",
    );
    await accessible(page);
    await page.goto("/folders/machines");
    await page.getByRole("link", { name: "Tags in this folder" }).click();
    await expect(page).toHaveURL(/\/tags\?folder=machines$/);
    await expect(cloud.getByRole("link", { name: /^lamp/ })).toBeVisible();
    await expect(cloud.getByRole("link", { name: /^finance/ })).toHaveCount(0);
  });

  test("a tag of a page leads to its pages in the bundle", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    // The tags of a concept stand under its title; the second link is in the closed panel.
    await page
      .locator(".okf-page-tags")
      .getByRole("link", { name: "Pages with the tag lamp" })
      .click();
    await expect(page).toHaveURL(/\/tags\/lamp\?bundle=lamp-manual$/);
    await expect(page.locator(".okf-hit")).toHaveCount(2);
    expect((await page.request.get("/tags/water?bundle=lamp-manual")).status()).toBe(404);
  });

  test("the type of a concept leads to the concepts of that type", async ({ page }) => {
    await page.goto("/bundles/lamp-manual/read/guide/setup");
    // The type is the first chip under the title; the second link stands in the closed panel.
    const links = page.getByRole("link", { name: "Concepts of type Task" });
    await expect(links).toHaveCount(1);
    await links.click();
    await expect(page).toHaveURL(/\/types\/Task\?bundle=lamp-manual$/);
    const list = page.getByRole("list", { name: "Concepts of type Task" });
    await expect(list.locator(".okf-hit")).toHaveCount(3);
    await expect(list).not.toContainText("Water the beds");
    await accessible(page);
    await page
      .getByRole("link", { name: "Show the concepts of this type in all bundles" })
      .click();
    await expect(page).toHaveURL(/\/types\/Task$/);
    await expect(list.locator(".okf-hit")).toHaveCount(5);
    await expect(list).toContainText("Water the beds");
    expect((await page.request.get("/types/Nothing")).status()).toBe(404);
  });
});

test.describe("types", () => {
  test("the types of every bundle and of one lead to their concepts", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Explore" }).click();
    await page.getByRole("banner").getByRole("link", { name: "Types" }).click();
    await expect(page).toHaveURL(/\/types$/);
    const cloud = page.getByRole("navigation", { name: "Types" });
    await accessible(page);
    await cloud.getByRole("link", { name: /^Task/ }).click();
    await expect(page).toHaveURL(/\/types\/Task$/);
    const list = page.getByRole("list", { name: "Concepts of type Task" });
    await expect(list.locator(".okf-hit")).toHaveCount(5);

    // The types of one bundle stand on its start page.
    await page.goto("/bundles/lamp-manual");
    await page.getByRole("link", { name: "Types of the bundle" }).click();
    await expect(page).toHaveURL(/\/types\?bundle=lamp-manual$/);
    await cloud.getByRole("link", { name: /^Task/ }).click();
    await expect(page).toHaveURL(/\/types\/Task\?bundle=lamp-manual$/);
    await expect(list.locator(".okf-hit")).toHaveCount(3);
    await page.getByRole("link", { name: "All types" }).click();
    await expect(page).toHaveURL(/\/types\?bundle=lamp-manual$/);
  });
});

test.describe("the search field", () => {
  test("suggests titles of every bundle with the bundle as context", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
    const field = page.getByRole("combobox", { name: "Search all bundles" });
    await expect(field).toBeFocused();
    await accessible(page);
    await field.fill("water");
    const option = page
      .getByRole("listbox", { name: "Suggestions" })
      .getByRole("option", { name: /Water the beds/ });
    await expect(option).toContainText("Garden Guide");
    await option.click();
    await expect(page.getByRole("heading", { level: 1, name: "Water the beds" })).toBeVisible();
    // In a bundle the search keeps to it at first; its cross widens it again.
    await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
    const scope = page.getByRole("group", { name: "Search in" });
    await expect(scope).toContainText("Garden Guide");
    await accessible(page);
    await field.fill("lamp");
    await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeHidden();
    await scope.getByRole("button", { name: "Remove Garden Guide" }).click();
    await expect(scope).toContainText("All bundles");
    await field.fill("lamp ");
    await expect(
      page.getByRole("listbox", { name: "Suggestions" }).getByRole("option", { name: /lamp/i }),
    ).not.toHaveCount(0);
    // A folder, with its subfolders, is chosen in the list.
    await scope.getByRole("button", { name: "Choose bundles" }).click();
    await accessible(page);
    await scope.getByRole("checkbox", { name: "Garden", exact: true }).check();
    await scope.getByRole("button", { name: "Done" }).click();
    await expect(
      scope.getByRole("button", { name: "Remove Garden", exact: true }),
    ).toBeVisible();
    await field.fill("lamp");
    await expect(page.getByRole("listbox", { name: "Suggestions" })).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(field).toBeHidden();
    await expect(
      page.getByRole("banner").getByRole("button", { name: "Search", exact: true }),
    ).toBeFocused();
    const answer = await page.request.get("/api/search?q=lamp&folder=machines");
    const titles = (await answer.json()).hits.map((h: { title: string }) => h.title);
    expect(titles).toContain("Set up the lamp");
    expect(titles).not.toContain("Water the beds");
    const both = await page.request.get(
      "/api/search?q=lamp&folder=machines&bundle=garden-guide",
    );
    const all = (await both.json()).hits.map((h: { title: string }) => h.title);
    expect(all).toEqual(expect.arrayContaining(["Set up the lamp", "Water the beds"]));
    expect((await page.request.get("/api/search?q=lamp&folder=nowhere")).status()).toBe(404);
  });
});

test.describe("search", () => {
  test("over every bundle, in chosen bundles, and in a folder", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
    await page.getByRole("combobox", { name: "Search all bundles" }).fill("lamp");
    await page.keyboard.press("Enter");
    const hits = page.getByRole("list", { name: "Results" });
    await expect(hits.getByRole("link", { name: "Water the beds" })).toBeVisible();
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await accessible(page);
    const scope = page.getByRole("group", { name: "Search in" });
    await expect(scope).toContainText("All bundles");
    await scope.getByRole("button", { name: "Choose bundles" }).click();
    await scope.getByRole("checkbox", { name: /Garden Guide/ }).check();
    await scope.getByRole("button", { name: "Done" }).click();
    await expect(page).toHaveURL(/bundle=garden-guide/);
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toHaveCount(0);
    await accessible(page);
    await page.goto("/folders/machines");
    await page.getByRole("searchbox", { name: "Search in this folder" }).fill("lamp");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/folder=machines/);
    await expect(
      page
        .getByRole("group", { name: "Search in" })
        .getByRole("button", { name: "Remove Machines" }),
    ).toBeVisible();
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await expect(hits.getByRole("link", { name: "Water the beds" })).toHaveCount(0);
  });
});

test.describe("about the library", () => {
  test("names bundles, errors of the file and sources without server paths", async ({
    page,
    browser,
  }) => {
    await page.goto("/about");
    // A guest cannot read the sources anew.
    await expect(page.getByRole("button", { name: "Read now" })).toHaveCount(0);
    const table = page.getByRole("table", { name: "The bundles" });
    await expect(table.getByRole("row")).toHaveCount(6);
    await expect(page.getByText('The folder "Bad Id" is invalid')).toBeVisible();
    // It might be a hidden one: only an admin learns of it.
    await expect(page.locator("body")).not.toContainText("no-such-bundle");
    const admin = await browser.newContext({ storageState: AS_ADMIN });
    const about = await admin.newPage();
    await about.goto("/about");
    await expect(about.getByText("Garden: no-such-bundle")).toBeVisible();
    await admin.close();
    await expect(page.locator(".okf-source-state")).toHaveCount(3);
    await expect(page.locator("body")).not.toContainText("/e2e/library");
    await expect(page.locator("body")).not.toContainText("/packages/okf");
    await accessible(page);
  });
});

test.describe("the findings of a bundle", () => {
  const F = "/bundles/faulty-okf/findings";

  test("stand on a page of the bundle, by file, with a filter", async ({ page }) => {
    await page.goto("/bundles/faulty-okf");
    // The start page of the bundle counts them, and a page names its own.
    await expect(page.locator("[data-bundle-findings]")).toContainText("Errors 4");
    await expect(page.getByRole("link", { name: "Findings of the bundle" })).toHaveAttribute(
      "href",
      F,
    );
    await page.goto("/bundles/faulty-okf/read");
    await page.getByRole("link", { name: /^Findings on this page: \d+$/ }).click();
    await expect(page).toHaveURL(new RegExp(`${F}#index\\.md$`));
    await expect(page.locator("h1")).toHaveText("Findings of Faulty OKF bundle");
    await expect(page.locator("[data-conformant]")).toHaveText(
      "Not conformant with OKF 0.3, findings that decide it: 4",
    );
    await expect(page.locator('[id="index.md"]')).toBeVisible();
    await expect(page.locator("body")).not.toContainText("/examples/");
    await accessible(page);
    // The page due for review now is among them, though the index does not hold it.
    await expect(page.locator('.okf-finding[data-code="stale"]')).toHaveCount(1);
    const filter = page.getByRole("navigation", { name: "Filter the findings" });
    await filter.getByRole("link", { name: "Errors 4" }).click();
    await expect(page).toHaveURL(new RegExp(`${F}\\?severity=error$`));
    await expect(page.locator(".okf-finding")).toHaveCount(4);
    await expect(page.locator('.okf-finding:not([data-severity="error"])')).toHaveCount(0);
    await filter.getByRole("link", { name: "front-matter 1", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${F}\\?severity=error&code=front-matter$`));
    await expect(page.locator(".okf-finding")).toHaveCount(1);
    // The active choice leads back.
    await filter.getByRole("link", { name: /^All/ }).click();
    await expect(page).toHaveURL(new RegExp(`${F}$`));
    // A file that is a page leads to it.
    await page.locator('[data-file="trust/stale.md"] h3 a').click();
    await expect(page).toHaveURL(/\/bundles\/faulty-okf\/read\/trust\/stale$/);
  });

  test("stand below the completeness of the bundle, whose bars open", async ({ page }) => {
    await page.goto(F);
    const bars = page.locator("#coverage [data-coverage]");
    await expect(bars).toHaveCount(3);
    const sourced = page.locator('[data-coverage="sourced"]');
    const link = sourced.locator('[data-coverage-gap="no-source"] a').first();
    await expect(link).toBeHidden();
    await sourced.locator("summary").click();
    await expect(link).toBeVisible();
    await accessible(page);
    await link.click();
    await expect(page).toHaveURL(/\/bundles\/faulty-okf\/read\//);
  });

  test("says so for a bundle without any, and knows only bundles and filters that exist", async ({
    page,
  }) => {
    await page.goto("/bundles/lamp-manual/findings?severity=nothing&code=nothing");
    await expect(page.locator("[data-conformant]")).toHaveText("Conformant with OKF 0.3");
    await expect(page.locator(".okf-findings-by-file")).toHaveCount(0);
    await expect(page.locator("#content")).toContainText("No findings.");
    await accessible(page);
    await page.goto("/bundles/lamp-manual/read");
    await expect(page.getByRole("link", { name: /^Findings on this page/ })).toHaveCount(0);
    expect((await page.goto("/bundles/nowhere/findings"))?.status()).toBe(404);
  });

  test("are only named on the page about the library, which leads to them", async ({
    page,
  }) => {
    await page.goto("/about");
    const table = page.locator(".okf-finding-summary");
    // Which other bundles stand here depends on the day: a page may be due for review.
    await expect(table.locator('tr[data-bundle="faulty-okf"]')).toHaveCount(1);
    await expect(table.locator('tr[data-bundle="lamp-manual"]')).toHaveCount(0);
    await expect(table.getByRole("link", { name: "Faulty OKF bundle" })).toHaveAttribute(
      "href",
      F,
    );
    await expect(page.locator(".okf-finding")).toHaveCount(0);
  });
});

test.describe("languages", () => {
  test("the switch changes the language and keeps it", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "DE" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { name: "Ordner", exact: true })).toBeVisible();
    await page.goto("/folders/garden");
    await expect(
      page.getByRole("searchbox", { name: "In diesem Ordner suchen" }),
    ).toBeVisible();
    await accessible(page);
  });
});

test.describe("the language of a new visitor", () => {
  test("follows the browser at first", async ({ browser }) => {
    const context = await browser.newContext({ locale: "de-DE" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await context.close();
  });
});

test.describe("descriptions for agents", () => {
  test("llms.txt, agents.md and openapi.json are open and name this address", async ({
    request,
    baseURL,
  }) => {
    const llms = await request.get("/llms.txt");
    expect(llms.status()).toBe(200);
    expect(llms.headers()["content-type"]).toContain("text/markdown");
    expect(await llms.text()).toContain(`${baseURL}/mcp`);
    const agents = await request.get("/agents.md");
    expect(await agents.text()).toContain(`${baseURL}/mcp`);
    const doc = await (await request.get("/openapi.json")).json();
    expect(doc.openapi).toBe("3.1.0");
    expect(Object.keys(doc.paths)).toContain("/api/search");
  });
});
