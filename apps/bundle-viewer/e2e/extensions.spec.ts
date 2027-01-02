import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, accessible } from "./accounts";

/**
 * The extensions in the settings. An extension that is off changes what
 * every request sees, so these tests run in a project of their own after
 * all others, one after another, and leave every extension on.
 */

test.describe.configure({ mode: "serial" });

const EXTENSIONS = "/settings/viewer";

test("a guest and a user do not reach the extensions", async ({ page, browser }) => {
  const former = await page.request.get("/settings/extensions", { maxRedirects: 0 });
  expect(former.status()).toBe(307);
  expect(former.headers().location).toBe(`${EXTENSIONS}#extensions`);
  await page.goto(EXTENSIONS);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(EXTENSIONS);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("switches the skills off and on again", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("link", { name: /^Viewer Configuration/ }).click();
    await expect(page).toHaveURL(new RegExp(`${EXTENSIONS}$`));
    await expect(page.locator("h1")).toHaveText("Viewer Configuration");
    await expect(page.locator("#extensions-title")).toHaveText("Extensions");
    await expect(page.locator("[data-extension]")).toHaveCount(18);
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(15);
    await accessible(page);
    expect((await page.request.get("/plugins")).status()).toBe(200);
    expect(await (await page.request.get("/llms.txt")).text()).toContain("/plugins/install.md");

    await page.getByRole("switch", { name: "Skills and plugins" }).click();
    const skills = page.locator('[data-extension="skills"]');
    await expect(skills).toHaveAttribute("data-on", "0");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(14);
    expect((await page.request.get("/plugins")).status()).toBe(404);
    expect((await page.request.get("/plugins/install.md")).status()).toBe(404);
    expect(await (await page.request.get("/llms.txt")).text()).not.toContain("plugins");
    await page.goto("/");
    await expect(page.locator('a[href="/plugins"]')).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Skills and plugins" }).click();
    await expect(skills).toHaveAttribute("data-on", "1");
    expect((await page.request.get("/plugins")).status()).toBe(200);
  });

  test("offers no plugin before an approval", async ({ page }) => {
    await page.goto("/plugins");
    await expect(page.locator("[data-plugin]")).toHaveCount(0);
    await expect(page.getByText("No plugin is released yet.")).toBeVisible();
    expect((await page.request.get("/plugins/marketplace.json")).status()).toBe(404);
    expect((await page.request.get("/plugins/install.md")).status()).toBe(404);
    // The library of these tests holds no skill, so there is no candidate.
    // The tile of the settings leads to the releases, and they lead to the page Plugins.
    await page.goto("/settings");
    await page
      .locator("#viewer")
      .getByRole("link", { name: /^Plugin releases/ })
      .click();
    await expect(page).toHaveURL(/\/settings\/plugins$/);
    await expect(page.getByRole("button", { name: "Approve and publish" })).toHaveCount(0);
    await expect(page.locator('#content a[href="/plugins"]')).toBeVisible();
    await accessible(page);
  });

  test("shows hazards as boxes and plain pages while the extension is off", async ({
    page,
  }) => {
    const PRUNING = "/bundles/garden-guide/read/pruning";
    const HAZARD = "/bundles/garden-guide/read/hazards/sharp-blades";
    // The hazard the page links stands before its text, the block of the text in it.
    await page.goto(PRUNING);
    const boxes = page.locator("[data-okf-hazard]");
    await expect(boxes).toHaveCount(2);
    const first = page.locator("[data-page-hazards] [data-okf-hazard]");
    await expect(first).toHaveAttribute("data-okf-hazard", "caution");
    await expect(first.locator(".okf-hazard__signal")).toHaveText("CAUTION");
    await expect(first).toContainText("Wear gloves.");
    await expect(page.locator('[data-comment-body] [data-okf-hazard="notice"]')).toContainText(
      "Frost after pruning",
    );
    await accessible(page);
    await first.getByRole("link", { name: "Cuts from sharp blades" }).click();
    await expect(page).toHaveURL(new RegExp(`${HAZARD}$`));
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(1);
    await expect(page.locator("[data-hazard-of]").getByRole("link")).toHaveText([
      "Mow the lawn",
      "Prune the roses",
    ]);
    await accessible(page);
    // The hazards of the bundle, from its start page.
    await page.goto("/bundles/garden-guide");
    await page.getByRole("link", { name: "Hazards of the bundle" }).click();
    await expect(page).toHaveURL(/\/bundles\/garden-guide\/hazards$/);
    await expect(page.locator("[data-hazard]")).toHaveCount(1);
    await expect(page.locator('[data-hazard="caution"]')).toContainText("Prune the roses");
    await accessible(page);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Hazards" }).click();
    await expect(page.locator('[data-extension="hazards"]')).toHaveAttribute("data-on", "0");
    await page.goto(PRUNING);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(0);
    await expect(page.locator("[data-comment-body] pre")).toContainText("level: notice");
    expect((await page.request.get("/bundles/garden-guide/hazards")).status()).toBe(404);
    expect((await page.goto(HAZARD))?.status()).toBe(200);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Hazards" }).click();
    await expect(page.locator('[data-extension="hazards"]')).toHaveAttribute("data-on", "1");
    await page.goto(PRUNING);
    await expect(page.locator("[data-okf-hazard]")).toHaveCount(2);
  });

  test("sets embeds in, shows them as links on request and while the extension is off", async ({
    page,
  }) => {
    const MOWING = "/bundles/garden-guide/read/mowing";
    // The hazard stands in the text as its box, the section in a frame.
    await page.goto(MOWING);
    const body = page.locator("[data-comment-body]");
    await expect(body.locator("[data-okf-embed]")).toHaveCount(2);
    await expect(body.locator('[data-okf-hazard="caution"]')).toContainText("Wear gloves.");
    await expect(page.locator("[data-page-hazards]")).toHaveCount(0);
    const frame = body.locator("aside.okf-embed");
    await expect(frame).toContainText("Embedded from");
    await expect(frame).toContainText("Water the beds in the early morning");
    await expect(frame.getByRole("link", { name: "Water the beds" })).toHaveAttribute(
      "href",
      "/bundles/garden-guide/read/watering#when",
    );
    await accessible(page);
    // The page that is taken in says by whom, in its panel.
    await page.goto("/bundles/garden-guide/read/watering");
    await expect(page.locator('.okf-linked-from [data-kind="embed"] a')).toHaveText([
      "Mow the lawn",
    ]);

    // As links: the choice stays with the reader.
    await page.goto(MOWING);
    await page.getByRole("button", { name: "Source" }).click();
    await expect(body.locator("[data-okf-embed]")).toHaveCount(0);
    await expect(body.getByRole("link", { name: "When to water" })).toBeVisible();
    await expect(page.locator("[data-page-hazards] [data-okf-hazard]")).toHaveCount(1);
    await page.reload();
    await expect(page.getByRole("button", { name: "Source" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Resolved" }).click();
    await expect(body.locator("[data-okf-embed]")).toHaveCount(2);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Embeds" }).click();
    await expect(page.locator('[data-extension="embeds"]')).toHaveAttribute("data-on", "0");
    await page.goto(MOWING);
    await expect(body.locator("[data-okf-embed]")).toHaveCount(0);
    await expect(page.locator(".okf-embed-view")).toHaveCount(0);
    await expect(body.getByRole("link", { name: "When to water" })).toBeVisible();

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Embeds" }).click();
    await expect(page.locator('[data-extension="embeds"]')).toHaveAttribute("data-on", "1");
    await page.goto(MOWING);
    await expect(body.locator("[data-okf-embed]")).toHaveCount(2);
  });

  test("sets the layout every PDF starts with, from a map, and takes it back", async ({
    page,
  }) => {
    const pages = page.locator("#state");
    await page.goto("/bundles/garden-guide/print/first-spring?paper=a5&cover=0");
    await expect(pages).toHaveText("4 pages");
    await page.getByText("Layout", { exact: true }).click();
    await page.getByRole("link", { name: /default for everybody/ }).click();
    await expect(page.locator("[data-print-proposed]")).toBeVisible();
    await expect(page.getByLabel("Paper")).toHaveValue("a5");
    await expect(page.getByLabel("Title page")).not.toBeChecked();
    await page.getByRole("combobox", { name: "Margins" }).selectOption("own");
    const left = page.getByRole("spinbutton", { name: "Left" });
    // Own margins begin with those that were there.
    await expect(left).toHaveValue("17.5");
    await left.fill("30");
    await accessible(page);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("[data-print-saved]")).toBeVisible();
    await expect(left).toHaveValue("30");

    await page.goto("/bundles/garden-guide/print/first-spring");
    await expect(pages).toHaveText("4 pages");
    await expect(page.getByLabel("Paper")).toHaveValue("a5");
    await expect(page.locator('input[name="inner"]')).toHaveValue("30");

    await page.goto("/settings");
    await page.locator('#viewer [data-settings-tile][href="/settings/print"]').click();
    await page.getByRole("button", { name: "Back to the layout of the viewer" }).click();
    await expect(page.locator("[data-print-saved]")).toBeVisible();
    await page.goto("/bundles/garden-guide/print/first-spring");
    await expect(pages).toHaveText("5 pages");
  });

  test("shares a vocabulary, leaves a bundle out of it, and takes it back", async ({
    page,
  }) => {
    const shown = page.locator(".okf-hit h2");
    await page.goto("/types/Routine");
    await expect(shown).toHaveText(["Mow the lawn"]);
    await expect(page.locator("[data-definition]")).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.locator('[data-extension="vocabulary"]').getByRole("link").click();
    await expect(page).toHaveURL(/\/settings\/vocabulary$/);
    await accessible(page);
    const save = page.getByRole("button", { name: "Save" });
    await page
      .getByLabel("Shared vocabulary")
      .selectOption({ label: "Workshop Words (definitions: 2)" });
    await save.click();
    await expect(page.locator("[data-vocabulary-saved]")).toBeVisible();

    // The other name finds the pages of both, under the definition.
    await page.goto("/types/Routine");
    await expect(page.locator("h1")).toContainText("Task");
    await expect(shown.filter({ hasText: "Mow the lawn" })).toHaveCount(1);
    await expect(shown.filter({ hasText: "Care for the lamp" })).toHaveCount(1);
    const definition = page.locator('[data-definition="workshop-words"]');
    await expect(definition).toContainText("A piece of work with an end.");
    const text = definition.getByText("A task is done once its last step is done.");
    await expect(text).toBeVisible();
    await accessible(page);
    await definition.locator("summary").click();
    await expect(text).toBeHidden();

    // The clouds and the page of the definition name the other names too.
    const cloud = page.locator(".okf-tag-cloud li");
    await page.goto("/types");
    await expect(cloud.filter({ hasText: "Task" })).toContainText("also Routine");
    await accessible(page);
    await page.goto("/tags");
    await expect(cloud.filter({ hasText: "lamp" })).toContainText("also water");
    await page.goto("/bundles/workshop-words/read/task");
    await expect(page.locator("[data-aliases]")).toHaveText("Other names: Routine");

    // The bundle and the type of a result lead on.
    await page.goto("/tags/water");
    await expect(page.locator("h1")).toContainText("lamp");
    const hit = page.locator(".okf-hit").filter({ hasText: "Water the beds" });
    await hit.getByRole("link", { name: "Garden Guide" }).click();
    await expect(page).toHaveURL(/\/bundles\/garden-guide$/);
    await page.goBack();
    await hit.locator(".okf-hit__place a").nth(1).click();
    await expect(page).toHaveURL(/\/types\/Task$/);

    await page.goto("/settings/vocabulary");
    await page.getByText("Leave bundles out").click();
    await page.getByLabel("Garden Guide").check();
    await save.click();
    await expect(page.locator("[data-vocabulary-saved]")).toBeVisible();
    await page.goto("/types/Routine");
    await expect(shown).toHaveText(["Mow the lawn"]);

    await page.goto("/settings/vocabulary");
    await page.getByLabel("Garden Guide").uncheck();
    await page.getByLabel("Shared vocabulary").selectOption("");
    await save.click();
    await expect(page.locator("[data-vocabulary-saved]")).toBeVisible();
    await page.goto("/types/Routine");
    await expect(shown).toHaveText(["Mow the lawn"]);
  });

  test("applies the rules a bundle states itself only while that is on", async ({ page }) => {
    const FINDINGS = "/bundles/workshop-words/findings";
    const found = page.locator('[data-code="own:workshop-words/reviewed"]');
    const row = page.locator('[data-extension="rules"]');
    const flip = async (on: string) => {
      await page.goto(EXTENSIONS);
      await page.getByRole("switch", { name: "Rules of a bundle" }).click();
      await expect(row).toHaveAttribute("data-on", on);
      await page.goto(FINDINGS);
    };
    await page.goto(FINDINGS);
    await expect(found).toHaveCount(1);
    await expect(found).toContainText("Somebody has checked every type. (field: verified)");
    // An error of a rule of its own leaves the bundle conformant.
    await expect(page.locator("[data-conformant]").first()).toHaveAttribute(
      "data-conformant",
      "true",
    );
    await accessible(page);
    await page
      .getByRole("navigation", { name: "Filter the findings" })
      .getByRole("link", { name: "Type without a review" })
      .click();
    await expect(page.locator(".okf-finding")).toHaveCount(1);
    await found.getByRole("link", { name: "Read the rule" }).click();
    await expect(page).toHaveURL(/\/bundles\/workshop-words\/read\/reviewed$/);
    await flip("0");
    await expect(found).toHaveCount(0);
    await flip("1");
    await expect(found).toHaveCount(1);
  });

  test("lets the rules of one bundle count for the whole library", async ({ page }) => {
    const found = page.locator('[data-code="own:workshop-words/minutes"]');
    const save = page.getByRole("button", { name: "Save" });
    const saved = page.locator("[data-rules-saved]");
    const choose = async (fill: () => Promise<unknown>) => {
      await page.goto("/settings/rules");
      await fill();
      await save.click();
      await expect(saved).toBeVisible();
    };
    const shared = page.getByLabel("Rules for all bundles");
    await page.goto("/settings");
    await page.locator('[data-settings-tile][href="/settings/rules"]').click();
    await expect(page.locator("h1")).toHaveText("Rules");
    const rule = page.locator('[data-rule="own:workshop-words/minutes"]');
    await expect(rule).toContainText("Workshop Words");
    await page.locator('[data-built-in="okf"] summary').click();
    await expect(page.locator('[data-built-in="okf"]')).toContainText("log-order");
    await accessible(page);

    await page.goto("/bundles/garden-guide/findings");
    const before = await page.locator(".okf-finding").count();
    await choose(() => shared.selectOption({ label: "Workshop Words (rules: 2)" }));
    await expect(rule).toContainText("counts for all");
    await page.goto("/bundles/garden-guide/findings");
    await expect(page.locator(".okf-finding")).toHaveCount(before + 2);
    await expect(found).toHaveCount(2);

    await choose(async () => {
      await page.getByText("Leave bundles out").click();
      await page.getByLabel("Garden Guide").check();
    });
    await page.goto("/bundles/garden-guide/findings");
    await expect(found).toHaveCount(0);
    await choose(async () => {
      await page.getByLabel("Garden Guide").uncheck();
      await shared.selectOption("");
    });
  });

  test("holds a bundle against earlier versions of OKF only while that is on", async ({
    page,
  }) => {
    const FINDINGS = "/bundles/garden-guide/findings";
    const section = page.locator("#older-versions");
    const row = page.locator('[data-extension="older-versions"]');
    const flip = async (on: string) => {
      await page.goto(EXTENSIONS);
      await page.getByRole("switch", { name: "Check against OKF 0.1 and 0.2" }).click();
      await expect(row).toHaveAttribute("data-on", on);
      await page.goto(FINDINGS);
    };
    await page.goto(FINDINGS);
    await expect(section).toHaveCount(0);
    await flip("1");
    await expect(section.locator('[data-older-version="0.2"]')).toContainText("title");
    await expect(section.locator('[data-older-version="0.1"]')).toBeVisible();
    await expect(page.locator("[data-conformant]").first()).toHaveAttribute(
      "data-conformant",
      "true",
    );
    await accessible(page);
    await flip("0");
    await expect(section).toHaveCount(0);
  });

  test("checks a bundle against the version it declares only while that is on", async ({
    page,
  }) => {
    test.slow();
    const row = page.locator('[data-extension="declared-version"]');
    const verdict = page.locator("[data-conformant]").first();
    const flip = async (on: string) => {
      await page.goto(EXTENSIONS);
      await page
        .getByRole("switch", { name: "Check against the version of the bundle" })
        .click();
      await expect(row).toHaveAttribute("data-on", on, { timeout: 30_000 });
      await page.goto("/bundles/garden-guide/findings");
    };
    // The bundle declares 0.3, so both ways give the same.
    await flip("1");
    await expect(verdict).toHaveText("Conformant with OKF 0.3");
    await flip("0");
    await expect(verdict).toHaveText("Conformant with OKF 0.3");
  });

  test("switches the maps off and on again", async ({ page }) => {
    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Maps", exact: true }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "0");
    await page.getByRole("switch", { name: "Maps", exact: true }).click();
    await expect(page.locator('[data-extension="maps"]')).toHaveAttribute("data-on", "1");
    await expect(page.locator('[data-extension][data-on="1"]')).toHaveCount(15);
  });

  test("takes the stars and the favorites away while the ratings are off", async ({ page }) => {
    const PAGE = "/bundles/garden-guide/read/watering";
    await page.goto(PAGE);
    await expect(page.locator(".okf-rating")).toHaveCount(1);
    await expect(page.locator('a[href="/favorites"]').first()).toBeAttached();

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Ratings" }).click();
    await expect(page.locator('[data-extension="ratings"]')).toHaveAttribute("data-on", "0");
    await page.goto(PAGE);
    await expect(page.locator("[data-comment-body]")).toBeVisible();
    await expect(page.locator(".okf-rating")).toHaveCount(0);
    await expect(page.locator('a[href="/favorites"]')).toHaveCount(0);
    expect((await page.request.get("/favorites")).status()).toBe(404);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Ratings" }).click();
    await expect(page.locator('[data-extension="ratings"]')).toHaveAttribute("data-on", "1");
    await page.goto(PAGE);
    await expect(page.locator(".okf-rating")).toHaveCount(1);
    expect((await page.request.get("/favorites")).status()).toBe(200);
  });

  test("takes the reader of the maps away while it is off, not the maps", async ({ page }) => {
    const READER = "/bundles/garden-guide/reader/first-spring";
    const ALONG = "/bundles/garden-guide/read/mowing?map=first-spring";
    const row = page.locator('[data-extension="reader"]');
    const links = page.locator(`a[href^="${READER}"]`);
    await page.goto(ALONG);
    await expect(links).toHaveCount(1);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Reader for maps" }).click();
    await expect(row).toHaveAttribute("data-on", "0");
    expect((await page.request.get(READER)).status()).toBe(404);
    await page.goto(ALONG);
    await expect(page.locator("[data-comment-body]")).toBeVisible();
    await expect(links).toHaveCount(0);
    await page.goto("/bundles/garden-guide");
    await expect(page.locator("[data-bundle-map]").first()).toBeVisible();
    await expect(links).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Reader for maps" }).click();
    await expect(row).toHaveAttribute("data-on", "1");
    expect((await page.request.get(READER)).status()).toBe(200);
    await page.goto("/bundles/garden-guide");
    await expect(links).toHaveCount(1);
  });

  test("offers a map as an e-book only while that and the reader are on", async ({ page }) => {
    const BOOK = "/bundles/garden-guide/ebook/first-spring";
    const row = page.locator('[data-extension="ebook"]');
    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Maps as e-books" }).click();
    await expect(row).toHaveAttribute("data-on", "0");
    expect((await page.request.get(BOOK)).status()).toBe(404);
    await page.goto("/bundles/garden-guide/reader/first-spring");
    await expect(page.getByRole("button", { name: "Open all" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Download as e-book" })).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Maps as e-books" }).click();
    await expect(row).toHaveAttribute("data-on", "1");
    expect((await page.request.get(BOOK)).status()).toBe(200);
  });

  test("lays a map out in pages only while that is on", async ({ page }) => {
    const PRINT = "/bundles/garden-guide/print/first-spring";
    const row = page.locator('[data-extension="pdf"]');
    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Maps as PDF" }).click();
    await expect(row).toHaveAttribute("data-on", "0");
    expect((await page.request.get(PRINT)).status()).toBe(404);
    await page.goto("/bundles/garden-guide/reader/first-spring");
    await expect(page.getByRole("button", { name: "Open all" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Save as PDF" })).toHaveCount(0);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Maps as PDF" }).click();
    await expect(row).toHaveAttribute("data-on", "1");
    expect((await page.request.get(PRINT)).status()).toBe(200);
  });

  test("turns no page and unfolds no concept while the effects are off", async ({
    page,
    browserName,
  }) => {
    await page.addInitScript(() => {
      const moved: string[] = [];
      Object.assign(window, { moved });
      const start = document.startViewTransition?.bind(document);
      if (start) {
        document.startViewTransition = (update) => {
          moved.push("page");
          return start(update);
        };
      }
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        moved.push("concept");
        return animate.apply(this, args);
      };
    });
    const moves = () => page.evaluate(() => (window as unknown as { moved: string[] }).moved);
    const row = page.locator('[data-extension="page-turn"]');
    const FIRST = "/bundles/okf-acme-retail/read/metrics/gross-margin";
    const next = async () => {
      await page.goto(FIRST);
      await page.locator('.okf-neighbour[rel="next"]').click();
      await expect(page).not.toHaveURL(new RegExp(`${FIRST}$`));
      await expect(page.locator(".okf-page")).toHaveCount(1);
    };
    const unfold = async () => {
      await page.goto("/bundles/garden-guide/reader/first-spring");
      await page.getByRole("button", { name: "Prune the roses" }).click();
      await expect(page.getByText("Cut each shoot above a bud")).toBeVisible();
    };

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Page-turning effects" }).click();
    await expect(row).toHaveAttribute("data-on", "0");
    await next();
    expect(await moves()).toEqual([]);
    await unfold();
    expect(await moves()).toEqual([]);

    await page.goto(EXTENSIONS);
    await page.getByRole("switch", { name: "Page-turning effects" }).click();
    await expect(row).toHaveAttribute("data-on", "1");
    await next();
    // Other browsers may not know view transitions. React animates parts of the page itself during the turn.
    if (browserName === "chromium") expect(await moves()).toContain("page");
    await page.evaluate(() => window.sessionStorage.clear());
    await unfold();
    expect(await moves()).toEqual(["concept", "concept"]);
  });

  test("shows the picture inside an SVG opened on its own only while that is on", async ({
    page,
  }) => {
    const SVG = "/media/lamp-manual/images/wiring.svg";
    // The file is one red picture: its middle is red when the picture shows.
    const middle = async () => {
      await page.goto(SVG);
      const shot = await page.screenshot({ clip: { x: 100, y: 50, width: 1, height: 1 } });
      await page.goto(EXTENSIONS);
      return page.evaluate(async (data) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement("canvas").getContext("2d")!;
        canvas.drawImage(image, 0, 0);
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
      }, shot.toString("base64"));
    };
    const row = page.locator('[data-extension="svg-images"]');
    expect(await middle()).toEqual([255, 0, 0]);
    await page.getByRole("switch", { name: "Pictures inside SVG files" }).click();
    await expect(row).toHaveAttribute("data-on", "0");
    expect(await middle()).not.toEqual([255, 0, 0]);
    await page.getByRole("switch", { name: "Pictures inside SVG files" }).click();
    await expect(row).toHaveAttribute("data-on", "1");
    expect(await middle()).toEqual([255, 0, 0]);
  });

  test("asks another server for an image only while that is on", async ({ page }) => {
    const asked: (string | undefined)[] = [];
    await page.route("https://images.example/**", (route) => {
      asked.push(route.request().headers().referer);
      return route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"/>',
      });
    });
    const row = page.locator('[data-extension="web-images"]');
    const flip = async (on: string) => {
      await page.goto(EXTENSIONS);
      await page.getByRole("switch", { name: "Images from the internet" }).click();
      await expect(row).toHaveAttribute("data-on", on);
      await page.goto("/bundles/workshop-words/read/minutes");
    };
    const image = page.getByRole("button", { name: /A lamp far away/ });
    await page.goto("/bundles/workshop-words/read/minutes");
    await expect(page.locator(".okf-image-missing")).toHaveText("A lamp far away");
    expect(asked).toEqual([]);

    await flip("1");
    await expect(image).toHaveJSProperty("naturalWidth", 300);
    expect(asked[0]).toBeUndefined();
    await image.click();
    await expect(page.locator("dialog.okf-image-viewer img")).toBeVisible();
    await page.keyboard.press("Escape");

    await flip("0");
    await expect(page.locator(".okf-image-missing")).toBeVisible();
    await expect(image).toHaveCount(0);
  });

  test("keeps the height of an icon and refuses one that is too large", async ({ page }) => {
    await page.goto(EXTENSIONS);
    const row = page.locator('[data-setting="iconHeight"]');
    const field = row.getByRole("spinbutton");
    await expect(field).toHaveValue("64");
    await row.getByRole("button", { name: /^About/ }).click();
    await expect(row.getByText("The default is 64.")).toBeVisible();
    await field.fill("32");
    await row.getByRole("button", { name: "Save" }).click();
    await expect(row).toHaveAttribute("data-value", "32");
    await field.fill("5000");
    await row.getByRole("button", { name: "Save" }).click();
    await page.reload();
    await expect(field).toHaveValue("32");
    await field.fill("64");
    await row.getByRole("button", { name: "Save" }).click();
    await expect(row).toHaveAttribute("data-value", "64");
  });

  test("folds a section and explains a switch behind the question mark", async ({ page }) => {
    await page.goto(EXTENSIONS);
    const section = page.locator("#extensions");
    const maps = section.locator('[data-extension="maps"]');
    await expect(section).toContainText("15 of 18 on");
    const text = maps.getByText("A page of the type OKF-Map");
    await expect(text).toBeHidden();
    await maps.getByRole("button", { name: "About Maps", exact: true }).click();
    await expect(text).toBeVisible();
    await section.getByRole("button", { name: "About Extensions" }).click();
    await expect(section.getByText("What this viewer does beyond plain OKF.")).toBeVisible();
    await accessible(page);
    await section.getByRole("button", { name: "Extensions", exact: true }).click();
    await expect(maps).toBeHidden();
    await expect(page.locator("#guests [data-guest-option]").first()).toBeVisible();
    await section.getByRole("button", { name: "Extensions", exact: true }).click();
    await expect(maps).toBeVisible();
  });
});
