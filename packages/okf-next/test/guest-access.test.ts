import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { can, configureGuests } from "@okfmono/okf-accounts/roles";
import { clearStylesConfig, configureStyles, saveStyle } from "@okfmono/okf-styles/store";
import { PERSONAL_STYLE_COOKIE } from "@okfmono/okf-styles/style";
import {
  GUEST_ACCESS_FILE,
  GuestAccessRejected,
  configureGuestAccess,
  readGuestAccess,
  setGuestAccess,
} from "../src/guest-access";
import { personalCookie } from "../src/personal-style";
import { personalStyleRoute, styleScriptRoute } from "../src/styles-route";
import { cleanUp, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** What the admin allows guests, and the style variant a visitor chooses for himself. */

let dir = "";
let forget: () => void = () => {};
beforeEach(async () => {
  dir = tempDir("guest-access");
  forget = await setAccounts(path.join(dir, "users"));
  configureStyles({ directory: path.join(dir, "styles") });
  saveStyle("night", { name: "Night", base: "okf", values: {} });
  configureGuestAccess(dir);
  configureGuests(readGuestAccess);
});
afterEach(() => {
  configureGuests(null);
  configureGuestAccess(null);
  clearStylesConfig();
  forget();
  cleanUp();
});

describe("the access of guests", () => {
  it("allows nothing beyond reading without a file, then what the admin switched", () => {
    expect(readGuestAccess()).toEqual([]);
    expect(can(null, "readComments")).toBe(false);
    expect(setGuestAccess("chooseStyle", true)).toEqual(["chooseStyle"]);
    expect(setGuestAccess("readComments", true)).toEqual(["readComments", "chooseStyle"]);
    expect(can(null, "readComments")).toBe(true);
    expect(can(null, "chooseStyle")).toBe(true);
    expect(setGuestAccess("chooseStyle", false)).toEqual(["readComments"]);
    expect(can(null, "chooseStyle")).toBe(false);
    expect(JSON.parse(fs.readFileSync(path.join(dir, GUEST_ACCESS_FILE), "utf8"))).toEqual({
      guests: ["readComments"],
    });
    expect(() => setGuestAccess("comment", true)).toThrow(GuestAccessRejected);
  });

  it("counts a file that does not fit as absent and keeps only known options", () => {
    fs.writeFileSync(path.join(dir, GUEST_ACCESS_FILE), "{");
    expect(readGuestAccess()).toEqual([]);
    fs.writeFileSync(
      path.join(dir, GUEST_ACCESS_FILE),
      JSON.stringify({ guests: ["comment", "readComments", "styles"] }),
    );
    expect(readGuestAccess()).toEqual(["readComments"]);
    expect(can(null, "comment")).toBe(false);
  });
});

describe("the own style variant", () => {
  const route = personalStyleRoute();
  const script = styleScriptRoute();
  const at = "http://localhost/api/style/personal";
  const put = (headers: Record<string, string>, id: unknown) =>
    route.PUT(
      new Request(at, {
        method: "PUT",
        headers: { ...headers, "content-type": "application/json" },
        body: JSON.stringify({ id }),
      }),
    );
  const cookieOf = (response: Response) => response.headers.getSetCookie()[0] ?? "";
  const scriptFor = async (cookie: string) =>
    (
      await script.GET(new Request("http://localhost/style.js", { headers: { cookie } }))
    ).text();

  it("reads the cookie out of a header", () => {
    expect(personalCookie(`a=1; ${PERSONAL_STYLE_COOKIE}=night; b=2`)).toBe("night");
    expect(personalCookie("a=1")).toBeNull();
    expect(personalCookie(null)).toBeNull();
  });

  it("is kept in a cookie for a signed-in user and applies in the script", async () => {
    const ada = await signInAs("user", "ada");
    const chosen = await put(ada, "night");
    expect(chosen.status).toBe(200);
    const cookie = cookieOf(chosen);
    expect(cookie).toMatch(new RegExp(`^${PERSONAL_STYLE_COOKIE}=night;`));
    expect(cookie).toContain("HttpOnly");
    expect((await put(ada, "missing")).status).toBe(404);
    const own = `${ada.cookie}; ${PERSONAL_STYLE_COOKIE}=night`;
    expect(await scriptFor(own)).toContain('"k":"night"');
    const answer = await script.GET(new Request("http://localhost/style.js"));
    expect(answer.headers.get("vary")).toBe("cookie");
    expect(await answer.text()).toContain('"k":null');
    const back = await route.DELETE(new Request(at, { method: "DELETE" }));
    expect(cookieOf(back)).toContain("Max-Age=0");
  });

  it("is open to guests only when the admin allows it", async () => {
    expect((await put({}, "night")).status).toBe(401);
    // A cookie a guest keeps from before does not apply.
    expect(await scriptFor(`${PERSONAL_STYLE_COOKIE}=night`)).toContain('"k":null');
    setGuestAccess("chooseStyle", true);
    expect((await put({}, "night")).status).toBe(200);
    expect(await scriptFor(`${PERSONAL_STYLE_COOKIE}=night`)).toContain('"k":"night"');
  });
});
