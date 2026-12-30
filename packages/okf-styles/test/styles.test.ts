import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FONTS, FONT_KEYS, font } from "../src/fonts";
import {
  StyleRejected,
  appliedShellTexts,
  appliedStyle,
  chosenStyle,
  clearStylesConfig,
  configureStyles,
  knownStyle,
  customStyles,
  deleteStyle,
  saveStyle,
  setChosenStyle,
} from "../src/store";
import {
  COLOURS,
  CustomStyle,
  DEFAULT_STYLE,
  HEADER_PARTS,
  OKF_STYLE,
  type ShippedStyle,
  StyleInput,
  StyleValues,
  contrast,
  currentStyleId,
  isCustomId,
  isStyle,
  registerStyles,
  shellTexts,
  shippedStyle,
  shippedStyles,
  styleAttributes,
  styleCss,
  styleScript,
} from "../src/style";
import { cleanUp, tempDir } from "../../../test-support/helpers";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const DEFAULTS = { title: "Handbook", footer: "Read with care." };

/** Two further variants, as an application registers them. */
const ROUND: ShippedStyle = {
  id: "round",
  name: "Round",
  description: { en: "Round.", de: "Rund." },
  base: { headingWeight: 700, radius: 24 },
  presets: { buttonShape: "pill" },
};
const DARK: ShippedStyle = {
  ...ROUND,
  id: "dark",
  name: "Dark",
  presets: { header: HEADER_PARTS, badgeShape: "square", badgeCase: "upper" },
};
beforeEach(() => registerStyles([OKF_STYLE, ROUND, DARK]));

describe("the shipped variants", () => {
  it("are OKF, the default, and what the application registers", () => {
    expect(shippedStyles().map((s) => s.id)).toEqual(["okf", "round", "dark"]);
    expect(DEFAULT_STYLE).toBe(OKF_STYLE.id);
    expect(isStyle("round")).toBe(true);
    expect(isCustomId("round")).toBe(false);
    expect(shippedStyle("gone")).toBe(OKF_STYLE);
    expect(() => registerStyles([ROUND])).toThrow("okf");
  });

  it("count as the base of a custom variant once they are registered", () => {
    const custom = { id: "mine", name: "Mine", base: "round", values: {} };
    expect(CustomStyle.parse(custom).base).toBe("round");
    expect(StyleInput.safeParse({ name: "Mine", base: "round", values: {} }).success).toBe(
      true,
    );
    registerStyles([OKF_STYLE]);
    expect(CustomStyle.parse(custom).base).toBe("okf");
    expect(StyleInput.safeParse({ name: "Mine", base: "round", values: {} }).success).toBe(
      false,
    );
  });

  it("OKF repeats the tokens of the components in variants.css", () => {
    const variants = fs.readFileSync(path.join(HERE, "..", "src", "variants.css"), "utf8");
    const components = fs.readFileSync(
      path.join(HERE, "..", "..", "okf-react", "src", "styles.css"),
      "utf8",
    );
    const block = variants.match(/\[data-style="okf"\]\s*\{([^}]*)\}/)?.[1] ?? "";
    const tokens = [...block.matchAll(/(--color-okf-[\w-]+):\s*([^;]+);/g)];
    expect(tokens.length).toBeGreaterThan(5);
    for (const [, name, value] of tokens) {
      expect(components, name).toContain(`${name}: ${value.trim()};`);
    }
  });
});

describe("the font catalogue", () => {
  it("knows each key once, with a stack", () => {
    expect(new Set(FONT_KEYS).size).toBe(FONTS.length);
    for (const f of FONTS) expect(font(f.key)?.stack).toBeTruthy();
    expect(font("comic")).toBeNull();
  });
});

describe("the values of a custom variant", () => {
  it("take hex colours, catalogue fonts and numbers within their limits", () => {
    const ok = StyleValues.safeParse({
      canvas: "#ffffff",
      accent: "#0055aa",
      bodyFont: FONT_KEYS[0],
      headingWeight: 700,
      fontSize: 110,
      lineHeight: 180,
      radius: 6,
      readingWidth: "wide",
      title: "My handbook",
      footer: "",
    });
    expect(ok.success).toBe(true);
  });

  it("refuse CSS in a colour, unknown fonts, keys and values out of range", () => {
    for (const bad of [
      { canvas: "red; background: url(x)" },
      { canvas: "#FFF" },
      { bodyFont: "comic" },
      { headingWeight: 500 },
      { fontSize: 200 },
      { lineHeight: 181 },
      { radius: -1 },
      { something: 1 },
      { title: "" },
      { title: "x".repeat(41) },
      { footer: "line\nbreak" },
    ]) {
      expect(StyleValues.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it("need a name and a shipped base", () => {
    expect(StyleInput.safeParse({ name: "Mine", base: "okf", values: {} }).success).toBe(true);
    expect(StyleInput.safeParse({ name: "", base: "okf", values: {} }).success).toBe(false);
    expect(StyleInput.safeParse({ name: "Mine", base: "gone", values: {} }).success).toBe(
      false,
    );
  });

  it("have identifiers that are no shipped variant", () => {
    expect(isCustomId("my-style")).toBe(true);
    expect(isCustomId("okf")).toBe(false);
    expect(isCustomId("../x")).toBe(false);
    expect(isCustomId("Big")).toBe(false);
    expect(isCustomId("a".repeat(41))).toBe(false);
  });
});

describe("from values to CSS", () => {
  it("sets each token of a colour group, the soft accent and the radii", () => {
    const css = styleCss({ ink: "#111111", accent: "#0055aa", radius: 12 });
    const ink = COLOURS.find((c) => c.key === "ink")!;
    for (const token of ink.tokens) expect(css[token]).toBe("#111111");
    expect(css["--color-okf-accent-soft"]).toContain("#0055aa");
    expect(css["--radius-okf-sm"]).toBe("4px");
    expect(css["--radius-okf"]).toBe("8px");
    expect(css["--radius-okf-lg"]).toBe("12px");
  });

  it("sets line height, reading width and font size, but not the base size", () => {
    const css = styleCss({ lineHeight: 180, readingWidth: "narrow", fontSize: 110 });
    expect(css["--leading-okf-body"]).toBe("1.80");
    expect(css["--container-okf-prose"]).toBe("40rem");
    expect(css["font-size"]).toBe("110%");
    expect(styleCss({ fontSize: 100 })["font-size"]).toBeUndefined();
  });

  it("names the parts of the header that have a colour", () => {
    expect(styleAttributes("okf")).toEqual({});
    expect(styleAttributes("okf", { headerGround: "#000000", headingWeight: 400 })).toEqual({
      "data-header": "ground",
      "data-heading-weight": "",
    });
  });

  it("sets the form of the safety messages, except the subtle one", () => {
    expect(styleAttributes("okf", { hazardForm: "iso" })).toEqual({
      "data-hazard-form": "iso",
    });
    expect(styleAttributes("okf", { hazardForm: "ansi" })["data-hazard-form"]).toBe("ansi");
    expect(styleAttributes("okf", { hazardForm: "subtle" })).toEqual({});
    expect(StyleValues.safeParse({ hazardForm: "loud" }).success).toBe(false);
  });

  it("sets folding and the sign of a notice, each only with a value", () => {
    expect(styleAttributes("okf", { hazardsCollapsible: "open", noticeSign: "hide" })).toEqual({
      "data-hazards-collapsible": "open",
      "data-notice-sign": "hide",
    });
    expect(
      styleAttributes("okf", { hazardsCollapsible: "no" })["data-hazards-collapsible"],
    ).toBeUndefined();
    expect(styleAttributes("okf", { noticeSign: "show" })).toEqual({});
  });

  it("sets the form, fill and lettering of badges, each only with a value", () => {
    expect(
      styleAttributes("okf", { badgeShape: "square", badgeFill: "solid", badgeCase: "upper" }),
    ).toEqual({
      "data-badge-shape": "square",
      "data-badge-fill": "solid",
      "data-badge-case": "upper",
    });
    expect(
      styleAttributes("okf", { badgeShape: "pill", badgeFill: "soft", badgeCase: "normal" }),
    ).toEqual({});
  });

  it("sets the form of buttons, and keeps the corner radius over a base with its own form", () => {
    expect(styleAttributes("okf", { buttonShape: "pill" })).toEqual({
      "data-button-shape": "pill",
    });
    expect(styleAttributes("okf", { buttonShape: "radius" })).toEqual({});
    expect(styleAttributes("round")).toEqual({ "data-button-shape": "pill" });
    expect(styleAttributes("round", { buttonShape: "radius" })).toEqual({
      "data-button-shape": "radius",
    });
    expect(styleAttributes("dark")).toEqual({
      "data-badge-case": "upper",
      "data-badge-shape": "square",
      "data-header": "ground text muted accent",
    });
    expect(styleAttributes("dark", { badgeShape: "pill", badgeCase: "normal" })).toEqual({
      "data-header": "ground text muted accent",
    });
  });

  it("sets the colours of trust after the accent, so that machine-confirmed can differ", () => {
    const css = styleCss({ accent: "#112233", machine: "#445566", line: "#cccccc" });
    expect(css["--color-okf-accent"]).toBe("#112233");
    expect(css["--color-okf-machine"]).toBe("#445566");
    expect(css["--color-okf-line"]).toBe("#cccccc");
    expect(styleCss({ accent: "#112233" })["--color-okf-machine"]).toBe("#112233");
  });

  it("keeps the texts of the shell out of the script", () => {
    const custom: CustomStyle = {
      id: "mine",
      name: "</script><b>",
      base: "okf",
      values: { title: "Secret title", accent: "#0055aa" },
    };
    const script = styleScript(custom);
    expect(script).toContain('"s":"okf"');
    expect(script).toContain('"k":"mine"');
    expect(script).not.toContain("Secret title");
    expect(script).not.toContain("</script>");
    expect(styleScript("okf")).toContain('"s":"okf","k":null');
  });

  it("puts the texts of the shell over the defaults", () => {
    expect(shellTexts({}, DEFAULTS)).toEqual(DEFAULTS);
    expect(shellTexts({ title: "Mine", footer: "" }, DEFAULTS)).toEqual({
      title: "Mine",
      footer: "",
    });
  });

  it("computes the contrast after WCAG", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#777777")).toBeCloseTo(1, 5);
    expect(contrast("red", "#ffffff")).toBeNull();
  });
});

describe("the storage", () => {
  let dir = "";
  beforeEach(() => {
    dir = path.join(tempDir("styles"), "styles");
    configureStyles({ directory: dir });
  });
  afterEach(() => {
    clearStylesConfig();
    cleanUp();
  });

  it("applies OKF without a choice, or what the environment names", () => {
    expect(appliedStyle()).toMatchObject({ id: "okf", origin: "default", custom: null });
    saveStyle("night", { name: "Night", base: "okf", values: {} });
    configureStyles({ directory: dir, fallback: "night" });
    expect(appliedStyle()).toMatchObject({ id: "night", origin: "environment" });
    // A variant that was shipped once is no longer known.
    configureStyles({ directory: dir, fallback: "elegant" });
    expect(appliedStyle()).toMatchObject({ id: "okf", origin: "default" });
    configureStyles({ directory: dir, fallback: "nonsense" });
    expect(appliedStyle()).toMatchObject({ id: "okf", origin: "default" });
  });

  it("knows nothing and refuses writing without a configuration", () => {
    clearStylesConfig();
    expect(customStyles()).toEqual([]);
    expect(appliedStyle().id).toBe("okf");
    expect(() => setChosenStyle("okf")).toThrow(StyleRejected);
  });

  it("saves, lists, chooses and deletes a custom variant", () => {
    const saved = saveStyle("house", {
      name: "House",
      base: "okf",
      values: { title: "House handbook", accent: "#0055aa" },
    });
    expect(saved.id).toBe("house");
    expect(customStyles().map((s) => s.id)).toEqual(["house"]);
    expect(setChosenStyle("house")).toBe("house");
    expect(appliedStyle()).toMatchObject({ id: "house", origin: "chosen", base: "okf" });
    expect(appliedShellTexts(DEFAULTS)).toEqual({ ...DEFAULTS, title: "House handbook" });

    deleteStyle("house");
    expect(customStyles()).toEqual([]);
    expect(chosenStyle()).toBe("okf");
    expect(appliedStyle()).toMatchObject({ id: "okf", origin: "chosen" });
  });

  it("applies the own choice of a visitor before the one for everyone, while it is known", () => {
    saveStyle("night", { name: "Night", base: "okf", values: {} });
    setChosenStyle("night");
    expect(appliedStyle(customStyles(), "okf")).toMatchObject({
      id: "okf",
      origin: "personal",
      custom: null,
      base: "okf",
    });
    saveStyle("house", { name: "House", base: "okf", values: { title: "House" } });
    expect(appliedStyle(customStyles(), "house")).toMatchObject({
      id: "house",
      origin: "personal",
      base: "okf",
    });
    expect(appliedShellTexts(DEFAULTS, "house")).toEqual({ ...DEFAULTS, title: "House" });
    expect(knownStyle("house")).toBe(true);
    // A choice that is gone or unknown leaves the one for everyone.
    expect(appliedStyle(customStyles(), "gone")).toMatchObject({
      id: "night",
      origin: "chosen",
    });
    // A variant stored on a base that is no longer shipped stands on OKF.
    fs.writeFileSync(
      path.join(dir, "old.json"),
      JSON.stringify({ id: "old", name: "Old", base: "elegant", values: {} }),
    );
    expect(customStyles().find((c) => c.id === "old")?.base).toBe("okf");
    deleteStyle("house");
    expect(knownStyle("house")).toBe(false);
    expect(appliedStyle(customStyles(), "house").id).toBe("night");
  });

  it("takes a former identifier for the variant that has another one today", () => {
    registerStyles([OKF_STYLE, { ...ROUND, formerIds: ["circle"] }, DARK]);
    expect(currentStyleId("circle")).toBe("round");
    expect(currentStyleId("gone")).toBe("gone");
    expect(isStyle("circle")).toBe(false);
    expect(isCustomId("circle")).toBe(false);
    expect(knownStyle("circle")).toBe(true);

    // The environment, the stored choice, a visitor's own choice and a place.
    configureStyles({ directory: dir, fallback: "circle" });
    expect(appliedStyle()).toMatchObject({ id: "round", origin: "environment" });
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, ".chosen"), "circle\n");
    expect(chosenStyle()).toBe("round");
    expect(appliedStyle(customStyles(), "circle")).toMatchObject({
      id: "round",
      origin: "personal",
      base: "round",
    });
    expect(appliedStyle(customStyles(), "okf", "circle")).toMatchObject({
      id: "round",
      origin: "place",
    });
    expect(setChosenStyle("circle")).toBe("round");

    // A custom variant stored on it keeps its base.
    fs.writeFileSync(
      path.join(dir, "old.json"),
      JSON.stringify({ id: "old", name: "Old", base: "circle", values: {} }),
    );
    expect(customStyles().find((c) => c.id === "old")?.base).toBe("round");
    expect(saveStyle("new", { name: "New", base: "circle", values: {} }).base).toBe("round");
  });

  it("applies the variant of a place before the own choice, while it is known", () => {
    saveStyle("night", { name: "Night", base: "okf", values: { title: "Night shift" } });
    expect(appliedStyle(customStyles(), "okf", "night")).toMatchObject({
      id: "night",
      origin: "place",
      base: "okf",
    });
    expect(appliedShellTexts(DEFAULTS, "okf", "night").title).toBe("Night shift");
    expect(appliedStyle(customStyles(), "night", "gone")).toMatchObject({
      id: "night",
      origin: "personal",
    });
    expect(appliedStyle(customStyles(), null, "gone").origin).toBe("default");
  });

  it("refuses what does not fit, with its status", () => {
    const status = (f: () => unknown) => {
      try {
        f();
      } catch (error) {
        return (error as StyleRejected).status;
      }
      return null;
    };
    expect(status(() => saveStyle("okf", { name: "x", base: "okf", values: {} }))).toBe(400);
    expect(status(() => saveStyle("../x", { name: "x", base: "okf", values: {} }))).toBe(400);
    expect(status(() => saveStyle("x", { name: "x", base: "okf", values: { a: 1 } }))).toBe(
      400,
    );
    expect(status(() => setChosenStyle("missing"))).toBe(404);
    expect(status(() => setChosenStyle(42))).toBe(404);
    expect(status(() => deleteStyle("missing"))).toBe(404);
  });

  it("skips files that do not fit and a choice that is gone", () => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "broken.json"), "{");
    fs.writeFileSync(
      path.join(dir, "other.json"),
      JSON.stringify({ id: "different", name: "X", base: "okf", values: {} }),
    );
    fs.writeFileSync(path.join(dir, ".chosen"), "gone\n");
    expect(customStyles()).toEqual([]);
    expect(chosenStyle()).toBeNull();
    expect(appliedStyle().id).toBe("okf");
  });
});
