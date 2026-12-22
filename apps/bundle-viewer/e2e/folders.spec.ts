import path from "node:path";
import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, accessible } from "./accounts";

/**
 * The folders in the settings. A change shows on the start page for
 * everyone, so these tests run in the project "settings" after all others,
 * one after another, and leave the folders as they found them.
 */

test.describe.configure({ mode: "serial" });

const FOLDERS = "/settings/folders";

test("a guest and a user do not reach the folders", async ({ page, browser }) => {
  await page.goto(FOLDERS);
  await expect(page).toHaveURL(/\/sign-in\?next=/);
  const user = await browser.newContext({ storageState: AS_USER });
  const other = await user.newPage();
  await other.goto(`${FOLDERS}/garden`);
  await expect(other).toHaveURL(/\/$/);
  await user.close();
});

test.describe("as an admin", () => {
  test.use({ storageState: AS_ADMIN });

  test("sets the title of the library and removes it for the name of the viewer", async ({
    page,
  }) => {
    await page.goto(FOLDERS);
    const form = page.getByRole("form", { name: "Title of the library" });
    const field = form.getByLabel("Title of the library");
    await expect(field).toHaveValue("Workshop Library");
    await expect(field).toHaveAttribute("placeholder", "OKF Viewer");
    await field.fill("");
    await form.getByRole("button", { name: "Save the title" }).click();
    await expect(form.getByRole("status")).toContainText("The title is removed");
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("OKF Viewer");
    await expect(page).toHaveTitle(/OKF Viewer/);

    await page.goto(FOLDERS);
    await form.getByLabel("Title of the library").fill("Workshop Library");
    await form.getByRole("button", { name: "Save the title" }).click();
    await expect(form.getByRole("status")).toHaveText("The title is saved.");
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Workshop Library");
  });

  test("creates a folder, edits it with a cover image and deletes it", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await page.getByRole("link", { name: /^Folders/ }).click();
    await expect(page).toHaveURL(new RegExp(`${FOLDERS}$`));
    await expect(page.locator("[data-folder]")).toHaveCount(3);
    await expect(page.locator('[data-folder="garden"]')).toContainText("1 not in the library");
    await expect(page.getByText('The folder "Bad Id" is invalid')).toBeVisible();
    await accessible(page);

    const create = page.getByRole("form", { name: "New folder" });
    await create.getByLabel("Name").fill("Machines");
    await create.getByRole("button", { name: "Create" }).click();
    await expect(create.getByRole("alert")).toContainText("have the same name");
    await create.getByLabel("Name").fill("Shelf");
    await create.getByLabel("Place").selectOption({ label: "Machines" });
    await create.getByRole("button", { name: "Create" }).click();
    await expect(page.getByRole("status")).toHaveText("The folder Shelf is created.");
    await page.locator('[data-folder="shelf"]').getByRole("link").click();

    await expect(page.locator("h1")).toHaveText("Machines › Shelf");
    const name = page.getByRole("form", { name: "Name" });
    await name.getByLabel("Name").fill("Shelves");
    await name.getByRole("button", { name: "Rename" }).click();
    await expect(name.getByRole("status")).toHaveText("The name is saved.");
    await expect(page.locator("h1")).toHaveText("Machines › Shelves");

    const description = page.getByRole("form", { name: "Description" });
    await description.getByLabel("Description").fill("Boards and brackets.");
    await description.getByRole("button", { name: "Save the description" }).click();
    await expect(description.getByRole("status")).toHaveText("The description is saved.");

    const move = page.getByRole("form", { name: "Move" });
    await move.getByLabel("Place").selectOption({ label: "Top level" });
    await move.getByRole("button", { name: "Move" }).click();
    await expect(move.getByRole("status")).toHaveText("The folder is moved.");
    await expect(page.locator("h1")).toHaveText("Shelves");

    const image = page.getByRole("form", { name: "Cover image" });
    await image
      .getByLabel("Image file")
      .setInputFiles(path.resolve("e2e/library/covers/garden.png"));
    await image.getByRole("button", { name: "Upload" }).click();
    await expect(image.getByRole("status")).toHaveText("The cover image is saved.");
    await expect(page.getByRole("img", { name: "Cover image" })).toHaveAttribute(
      "src",
      /^\/folder-image\/shelf\?v=/,
    );

    const bundles = page.getByRole("form", { name: "Bundles" });
    await bundles.getByLabel("Filter").fill("lamp");
    await bundles.getByRole("checkbox").filter({ visible: true }).first().check();
    await bundles.getByRole("button", { name: "Save the choice" }).click();
    await expect(bundles.getByRole("status")).toHaveText("Saved: 1 bundle in this folder.");
    await accessible(page);

    await page.goto("/");
    const tile = page.locator('a[href="/folders/shelf"]');
    await expect(tile).toContainText("Shelves");
    await expect(tile).toContainText("Boards and brackets.");
    await expect(tile.locator("img")).toHaveAttribute("src", /^\/folder-image\/shelf\?v=/);

    await page.goto(`${FOLDERS}/shelf`);
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete folder" }).click();
    await expect(page).toHaveURL(new RegExp(`${FOLDERS}$`));
    await expect(page.locator("[data-folder]")).toHaveCount(3);
  });

  test("removes a bundle that left the library from a folder", async ({ page }) => {
    await page.goto(`${FOLDERS}/garden`);
    await page.getByRole("button", { name: "Remove no-such-bundle" }).click();
    await expect(page.getByRole("button", { name: "Remove no-such-bundle" })).toHaveCount(0);
  });
});
