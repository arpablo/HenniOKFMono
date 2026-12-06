import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

/** Every page passes axe with the rules of WCAG 2.1 AA. */
async function accessible(page: Page) {
  // Next.js streams the metadata after the body: the title may come later than the page.
  await expect(page).toHaveTitle(/\S/);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}

test.describe("reading the bundle", () => {
  test("the start page is the root index of the bundle", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Lamp Manual");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lamp Manual");
    const toc = page.getByRole("navigation", { name: "Contents" });
    await expect(toc.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await accessible(page);
  });

  test("a page with breadcrumb, trust, body, panels and its neighbours", async ({ page }) => {
    await page.goto("/read/guide/setup");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Set up the lamp");
    await expect(
      page.getByRole("navigation", { name: "Location in the bundle" }),
    ).toContainText("Guide");
    await expect(page.locator(".okf-badges")).toContainText("Human-reviewed");
    await expect(page.locator(".okf-content")).toContainText("Fit the shade until it clicks.");
    await expect(
      page.getByRole("navigation", { name: "Contents" }).locator('[aria-current="page"]'),
    ).toHaveText("Set up the lamp");
    await accessible(page);
    await page.locator(".okf-content").getByRole("link", { name: "care for the lamp" }).click();
    await expect(page).toHaveURL(/\/read\/guide\/care$/);
    await expect(page.locator(".okf-linked-from")).toContainText("Set up the lamp");
  });

  test("a deprecated page names its replacement", async ({ page }) => {
    await page.goto("/read/old-setup");
    await expect(page.locator(".okf-banner")).toContainText("Set up the lamp");
    await accessible(page);
  });

  test("an unknown page is 404", async ({ page }) => {
    const response = await page.goto("/read/no/such/page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "This page does not exist in the bundle.",
    );
  });
});

test.describe("the image viewer", () => {
  test("opens an image by keyboard and gives the focus back", async ({ page }) => {
    await page.goto("/read/guide/setup");
    const image = page.locator(".okf-content img.okf-image");
    await expect(image).toHaveAttribute("role", "button");
    await image.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "A reading lamp with a round shade" });
    await expect(dialog).toBeVisible();
    await accessible(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(image).toBeFocused();
  });
});

test.describe("files of the bundle", () => {
  test("a listed image is served with a strict policy; nothing else is", async ({
    request,
  }) => {
    const image = await request.get("/media/images/lamp.svg");
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/svg+xml");
    expect(image.headers()["content-security-policy"]).toContain("sandbox");
    expect(image.headers()["x-content-type-options"]).toBe("nosniff");
    for (const path of [
      "/media/guide/setup.md",
      "/media/.hidden",
      "/media/%2e%2e/package.json",
    ]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });
});

test.describe("search", () => {
  test("finds a page and filters by type", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("combobox", { name: "Search the bundle" }).fill("shade");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=shade/);
    const hits = page.getByRole("list", { name: "Results" });
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
    await accessible(page);
    await page.getByLabel("Type").selectOption("Task");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/type=Task/);
    await expect(hits.getByRole("link", { name: "Set up the lamp" })).toBeVisible();
  });
});

test.describe("the search field", () => {
  test("suggests titles while typing and opens the chosen one", async ({ page }) => {
    await page.goto("/");
    const field = page.getByRole("combobox", { name: "Search the bundle" });
    await field.fill("set up");
    const list = page.getByRole("listbox", { name: "Suggestions" });
    await expect(list.getByRole("option", { name: /Set up the lamp/ })).toBeVisible();
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await accessible(page);
    await field.press("Escape");
    await expect(list).toBeHidden();
    await field.press("ArrowDown");
    await expect(list.getByRole("option", { name: /Set up the lamp/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await field.press("Enter");
    await expect(
      page.getByRole("heading", { level: 1, name: "Set up the lamp" }),
    ).toBeVisible();
    const answer = await page.request.get("/api/search?suggest=1&q=set%20up");
    expect((await answer.json()).suggestions[0]).toMatchObject({ title: "Set up the lamp" });
    expect((await page.request.get(`/api/search?q=${"x".repeat(201)}`)).status()).toBe(400);
  });
});

test.describe("the graph", () => {
  test("draws the bundle and lists its pages", async ({ page }) => {
    await page.goto("/graph");
    const canvas = page.locator(".okf-graph__canvas");
    await expect(canvas.locator("canvas").first()).toBeVisible();
    await expect(canvas).toHaveAttribute("aria-label", /Graph of \d+ pages and \d+ links/);
    await page.getByText("As a list").click();
    await expect(page.locator(".okf-graph-list__table")).toContainText("Care for the lamp");
    await accessible(page);
  });

  test("leaves out index and log files on request", async ({ page }) => {
    await page.goto("/graph");
    const all = Number(
      await page.locator(".okf-graph__canvas").getAttribute("data-graph-nodes"),
    );
    await page.getByLabel("Index and log files").uncheck();
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/files=hide/);
    const fewer = Number(
      await page.locator(".okf-graph__canvas").getAttribute("data-graph-nodes"),
    );
    expect(fewer).toBeLessThan(all);
  });

  test("the local graph of a page opens, widens and goes full screen", async ({ page }) => {
    await page.goto("/read/guide/setup");
    const panel = page.locator(".okf-local-graph");
    await panel.locator("summary").click();
    const canvas = panel.locator(".okf-graph__canvas");
    await expect(canvas.locator("canvas").first()).toBeVisible();
    const one = Number(await canvas.getAttribute("data-graph-nodes"));
    await panel.getByLabel("Two steps").check();
    await expect(canvas.locator("canvas").first()).toBeVisible();
    await expect
      .poll(async () => Number(await canvas.getAttribute("data-graph-nodes")))
      .toBeGreaterThanOrEqual(one);
    await panel.getByRole("button", { name: "Full screen" }).click();
    await expect(page.locator(".okf-graph--full")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".okf-graph--full")).toHaveCount(0);
  });
});

test.describe("tags", () => {
  test("the cloud leads to the pages of a tag, and a page to its tags", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: "Tags" }).click();
    await expect(page).toHaveURL(/\/tags$/);
    const cloud = page.getByRole("navigation", { name: "Tag cloud" });
    await expect(cloud.locator('a[data-step="5"]')).toHaveText(/^lamp/);
    await accessible(page);
    await cloud.getByRole("link", { name: /^lamp/ }).click();
    await expect(page).toHaveURL(/\/tags\/lamp$/);
    const list = page.getByRole("list", { name: "Pages with the tag lamp" });
    await expect(list.locator(".okf-hit")).toHaveCount(2);
    await accessible(page);
    await list.getByRole("link", { name: "Set up the lamp" }).click();
    await page.getByRole("link", { name: "Pages with the tag setup" }).click();
    await expect(page).toHaveURL(/\/tags\/setup$/);
    expect((await page.request.get("/tags/no-such-tag")).status()).toBe(404);
  });
});

test.describe("about the bundle", () => {
  test("names the bundle, its conformance and its source without the server path", async ({
    page,
  }) => {
    await page.goto("/about");
    await expect(page.getByText("Conformant to OKF 0.3")).toBeVisible();
    await expect(page.locator(".okf-source-state")).toContainText("bundle");
    await expect(page.locator("body")).not.toContainText("/e2e/bundle");
    await expect(page.getByText("No findings.")).toBeVisible();
    await accessible(page);
  });
});

test.describe("languages", () => {
  test("the switch changes the language and keeps it", async ({ page }) => {
    await page.goto("/read/guide/setup");
    await page.getByRole("button", { name: "Deutsch" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("link", { name: "Über dieses Bundle" })).toBeVisible();
    await expect(page.locator(".okf-badges")).toContainText("Von Menschen geprüft");
    await page.goto("/graph");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Graph");
    await expect(page.getByLabel("Index- und Log-Dateien")).toBeVisible();
    await accessible(page);
  });

  test("the browser language decides at first", async ({ browser }) => {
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
