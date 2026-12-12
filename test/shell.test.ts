import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyShellAppearance,
  clearShellAppearance,
  DEFAULT_SHELL_APPEARANCE,
  sanitizeShellAppearance,
  watchShellAppearance,
  type ShellAppearance,
} from "../src/shell";

const root = document.documentElement;

const dark: ShellAppearance = {
  ...DEFAULT_SHELL_APPEARANCE,
  colorScheme: "dark",
  accentName: "teal",
  contrast: "high",
  reducedMotion: true,
  font: { family: "Cantarell", sizePt: 12, textScale: 1.25 },
  monospaceFont: { family: "Source Code Pro", sizePt: 11, textScale: 1 },
  buttonLayout: { start: ["close"], end: ["minimize", "maximize"] },
  windowState: "maximized",
  focused: false,
};

afterEach(() => {
  clearShellAppearance(root);
  delete (window as unknown as Record<string, unknown>).__LEOFORMA_SHELL__;
  delete (window as unknown as Record<string, unknown>).__leoformaShellUpdate;
});

describe("sanitizeShellAppearance", () => {
  it("rejects anything that is not an object", () => {
    for (const raw of [null, undefined, 3, "dark", [], [{}]]) {
      expect(sanitizeShellAppearance(raw)).toBeNull();
    }
  });

  it("falls back to defaults for an empty object", () => {
    expect(sanitizeShellAppearance({})).toEqual(DEFAULT_SHELL_APPEARANCE);
  });

  it("keeps valid values", () => {
    expect(sanitizeShellAppearance(dark)).toEqual(dark);
  });

  it("replaces unknown enum values", () => {
    const result = sanitizeShellAppearance({
      colorScheme: "sepia",
      accentName: "magenta",
      contrast: "extreme",
      windowState: "floating",
    });
    expect(result).toMatchObject({
      colorScheme: "light",
      accentName: "blue",
      contrast: "normal",
      windowState: "normal",
    });
  });

  it("rejects unsafe or out of range fonts", () => {
    const result = sanitizeShellAppearance({
      font: { family: 'x"; background: url(//evil)', sizePt: 500, textScale: NaN },
      monospaceFont: { family: "a".repeat(101), sizePt: "11" },
    });
    expect(result?.font).toEqual(DEFAULT_SHELL_APPEARANCE.font);
    expect(result?.monospaceFont).toEqual(DEFAULT_SHELL_APPEARANCE.monospaceFont);
  });

  it("drops unknown and duplicate window buttons", () => {
    const result = sanitizeShellAppearance({
      buttonLayout: { start: ["close", "close", "icon", 4], end: "close" },
    });
    expect(result?.buttonLayout).toEqual({ start: ["close"], end: [] });
  });

  it("treats only an explicit false as unfocused", () => {
    expect(sanitizeShellAppearance({ focused: false })?.focused).toBe(false);
    expect(sanitizeShellAppearance({ focused: 0 })?.focused).toBe(true);
  });
});

describe("applyShellAppearance", () => {
  it("sets the attributes and properties the theme reads", () => {
    applyShellAppearance(root, dark);
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(root.getAttribute("data-accent")).toBe("teal");
    expect(root.getAttribute("data-contrast")).toBe("high");
    expect(root.getAttribute("data-reduced-motion")).toBe("");
    expect(root.getAttribute("data-window-state")).toBe("maximized");
    expect(root.getAttribute("data-backdrop")).toBe("");
    expect(root.getAttribute("data-window-buttons-start")).toBe("close");
    expect(root.getAttribute("data-window-buttons-end")).toBe("minimize maximize");
    expect(root.style.getPropertyValue("--ds-font-sans")).toBe('"Cantarell", system-ui, sans-serif');
    expect(root.style.getPropertyValue("--ds-font-mono")).toBe('"Source Code Pro", monospace');
    expect(root.style.getPropertyValue("--ds-shell-font-size")).toBe("12pt");
    expect(root.style.getPropertyValue("--ds-shell-text-scale")).toBe("1.25");
  });

  it("removes the optional attributes when they stop applying", () => {
    applyShellAppearance(root, dark);
    applyShellAppearance(root, {
      ...dark,
      reducedMotion: false,
      focused: true,
      buttonLayout: { start: [], end: [] },
    });
    expect(root.hasAttribute("data-reduced-motion")).toBe(false);
    expect(root.hasAttribute("data-backdrop")).toBe(false);
    expect(root.hasAttribute("data-window-buttons-start")).toBe(false);
    expect(root.hasAttribute("data-window-buttons-end")).toBe(false);
  });

  it("sanitizes what it is given", () => {
    applyShellAppearance(root, { ...dark, accentName: "magenta" } as unknown as ShellAppearance);
    expect(root.getAttribute("data-accent")).toBe("blue");
  });

  it("does not touch the palette attribute", () => {
    root.setAttribute("data-palette", "adwaita");
    applyShellAppearance(root, dark);
    expect(root.getAttribute("data-palette")).toBe("adwaita");
    root.removeAttribute("data-palette");
  });

  it("is undone by clearShellAppearance", () => {
    applyShellAppearance(root, dark);
    clearShellAppearance(root);
    expect(root.getAttributeNames().filter((n) => n.startsWith("data-"))).toEqual([]);
    expect(root.style.getPropertyValue("--ds-font-sans")).toBe("");
  });
});

describe("watchShellAppearance", () => {
  const globals = window as unknown as Record<string, unknown>;

  it("applies the initial payload before the first update", () => {
    globals.__LEOFORMA_SHELL__ = dark;
    const stop = watchShellAppearance();
    expect(root.getAttribute("data-theme")).toBe("dark");
    stop();
  });

  it("leaves the page alone without a payload", () => {
    const stop = watchShellAppearance();
    expect(root.hasAttribute("data-theme")).toBe(false);
    stop();
  });

  it("applies live updates and reports them", () => {
    const onChange = vi.fn();
    const stop = watchShellAppearance(window, { onChange });
    (globals.__leoformaShellUpdate as (p: unknown) => void)({ ...dark, colorScheme: "light" });
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(root.getAttribute("data-accent")).toBe("teal");
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });

  it("ignores an invalid update", () => {
    const onChange = vi.fn();
    const stop = watchShellAppearance(window, { onChange });
    (globals.__leoformaShellUpdate as (p: unknown) => void)("garbage");
    expect(onChange).not.toHaveBeenCalled();
    expect(root.hasAttribute("data-theme")).toBe(false);
    stop();
  });

  it("removes its hook on stop, and only its own", () => {
    const stop = watchShellAppearance();
    const second = watchShellAppearance();
    stop();
    expect(globals.__leoformaShellUpdate).toBeTypeOf("function");
    second();
    expect(globals.__leoformaShellUpdate).toBeUndefined();
  });

  it("uses custom global names", () => {
    globals.__APP_SHELL__ = dark;
    const stop = watchShellAppearance(window, { initialKey: "__APP_SHELL__", hookKey: "__appUpdate" });
    expect(root.getAttribute("data-accent")).toBe("teal");
    expect(globals.__appUpdate).toBeTypeOf("function");
    stop();
    delete globals.__APP_SHELL__;
  });
});

describe("shell styles", () => {
  const source = (name: string) => readFileSync(join(__dirname, "..", name), "utf8");

  it("shortens motion when the shell asks for reduced motion, in every theme", () => {
    const build = source("scripts/build.mjs");
    expect(build).toContain(":root[data-reduced-motion],");
    expect(build).toContain(":root[data-palette][data-reduced-motion]");
  });

  it("stops the spinner and sheet animations under the reduced motion attribute", () => {
    const css = source("src/styles/components.css");
    expect(css).toContain(":root[data-reduced-motion] .ds-spinner {\n  animation-duration: 4s;");
    expect(css).toContain(":root[data-reduced-motion] .ds-sheet {\n  animation: none;");
  });

  it("scales the Adwaita base font with the shell text scale", () => {
    expect(source("src/styles/components.css")).toContain(
      "calc(0.9167rem * var(--ds-shell-text-scale, 1))",
    );
  });
});
