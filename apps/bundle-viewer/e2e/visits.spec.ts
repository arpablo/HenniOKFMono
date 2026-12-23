import { type Page, expect, test } from "@playwright/test";
import { AS_ADMIN, AS_USER, GUEST, accessible } from "./accounts";

/**
 * The daily counter: the start page and the welcome page report themselves
 * from the browser, and the admin reads the numbers on the status page. The
 * other tests open these pages at the same time, so a number may grow by more.
 */

/** The name of the headless browser is one the counter leaves out. */
const READER = "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15";

/** A browser that was never here. */
const NEW = { cookies: [], origins: [] };

async function sums(admin: Page): Promise<number[]> {
  await admin.goto("/status");
  const cells = await admin.locator("[data-visits-sum] td").allTextContents();
  return cells.map((c) => Number(c.replace(/\D/g, "")));
}

/** Opens a page and waits for its report. */
async function opened(page: Page, address: string): Promise<number> {
  const report = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/visit");
  await page.goto(address);
  return (await report).status();
}

test("counts guests, accounts and first visits", async ({ browser }) => {
  const admin = await (await browser.newContext({ storageState: AS_ADMIN })).newPage();
  const before = await sums(admin);
  const visit = async (storageState: string | typeof NEW, address: string) => {
    const context = await browser.newContext({ storageState, userAgent: READER });
    const page = await context.newPage();
    expect(await opened(page, address)).toBe(204);
    return { context, page };
  };
  await (await visit(GUEST, "/")).context.close();
  await (await visit(AS_USER, "/")).context.close();
  const { context, page } = await visit(NEW, "/");
  await expect(page).toHaveURL(/\/welcome$/);
  // The mark is gone with the first report.
  expect((await context.cookies()).map((c) => c.name)).not.toContain("okf-first");
  await context.close();
  const after = await sums(admin);
  expect(after).toHaveLength(4);
  after.forEach((n, i) => expect(n).toBeGreaterThan(before[i]));
  await accessible(admin);
  await admin.context().close();
});

test("takes no report from another site or about another page", async ({
  request,
  baseURL,
}) => {
  const send = (origin: string, page: string) =>
    request.post("/api/visit", { headers: { origin }, data: { page } });
  expect((await send("https://elsewhere.example", "home")).status()).toBe(403);
  expect((await send(new URL(baseURL!).origin, "tags")).status()).toBe(400);
});
