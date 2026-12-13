import { expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, READ, accessible } from "./accounts";

/** Stars on a page and the own favorites, on the accounts of `accounts.setup.ts`. */

const PAGE = `${READ}/guide/care`;

test.describe("ratings", () => {
  test("a guest sees the average and is sent to sign in for the favorites", async ({
    page,
  }) => {
    await page.goto(PAGE);
    const rating = page.getByRole("region", { name: "Rating" });
    await expect(rating).toBeVisible();
    await expect(rating.getByRole("radiogroup")).toHaveCount(0);
    await expect(
      rating.getByRole("link", { name: "Sign in to rate this page." }),
    ).toBeVisible();
    await page.goto("/favorites");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Ffavorites/);
  });

  test.describe("as a user and an admin", () => {
    test.describe.configure({ mode: "serial" });

    test("a user rates a page and finds it among the favorites", async ({ browser }) => {
      const context = await browser.newContext({ storageState: AS_USER });
      const page = await context.newPage();
      await page.goto(PAGE);
      const rating = page.getByRole("region", { name: "Rate this page" });
      const stars = rating.getByRole("radiogroup");
      await stars.getByRole("radio", { name: "5 stars" }).click();
      await expect(stars.getByRole("radio", { name: "5 stars" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await expect(rating).toContainText("Average 5.0 from 1 rating");
      // The arrow keys move the choice, as in a group of radio buttons.
      await stars.getByRole("radio", { name: "5 stars" }).press("ArrowLeft");
      await expect(stars.getByRole("radio", { name: "4 stars" })).toBeFocused();
      await expect(rating).toContainText("Average 4.0 from 1 rating");
      await accessible(page);

      await page.reload();
      await expect(stars.getByRole("radio", { name: "4 stars" })).toHaveAttribute(
        "aria-checked",
        "true",
      );

      await page.getByRole("link", { name: "Favorites" }).click();
      await expect(page).toHaveURL(/\/favorites$/);
      await expect(page.getByRole("heading", { name: "Favorites", level: 1 })).toBeVisible();
      const favorite = page.locator("[data-favorite]").filter({ hasText: "Care" });
      await expect(favorite).toBeVisible();
      await accessible(page);

      // From five stars on the page leaves the list; the address keeps the choice.
      await page.getByLabel("From").fill("5");
      await expect(page).toHaveURL(/min=5/);
      await expect(page.getByText("No page has that many stars.")).toBeVisible();
      await page.reload();
      await expect(page.getByText("No page has that many stars.")).toBeVisible();
      await page.getByRole("button", { name: "Show all rated pages" }).click();
      await expect(page).toHaveURL(/min=1/);
      await expect(favorite).toBeVisible();
      await expect(page.getByLabel("From")).toBeFocused();
      await context.close();
    });

    test("an admin rates too; the average counts both", async ({ browser }) => {
      const context = await browser.newContext({ storageState: AS_ADMIN });
      const page = await context.newPage();
      await page.goto(PAGE);
      const rating = page.getByRole("region", { name: "Rate this page" });
      await rating.getByRole("radio", { name: "2 stars" }).click();
      await expect(rating).toContainText("Average 3.0 from 2 ratings");
      await rating.getByRole("button", { name: "Remove rating" }).click();
      await expect(rating).toContainText("Not rated yet");
      await expect(rating).toContainText("Average 4.0 from 1 rating");
      await context.close();
    });
  });
});
