import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { themes, type ColorMode } from "../src/tokens";
import type { AccentName } from "../src/shell";

const root = join(__dirname, "..");

function applyOsPreference(css: string, osDark: boolean): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@media \(([^)]*)\) \{([\s\S]*?)\n\}/g, (_, query: string, inner: string) =>
      query === "prefers-color-scheme: dark" && osDark ? inner : "",
    );
}

function cascadedValue(css: string, property: string, element: Element, osDark: boolean): string | undefined {
  let best: { weight: number; value: string } | undefined;
  for (const [, selectors, body] of applyOsPreference(css, osDark).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const value = new RegExp(`${property}: ([^;]+);`).exec(body!)?.[1];
    if (value === undefined) continue;
    for (const selector of selectors!.split(",").map((s) => s.trim())) {
      if (!element.matches(selector)) continue;
      const weight = (selector.match(/\[|:root/g) ?? []).length;
      if (!best || weight >= best.weight) best = { weight, value };
    }
  }
  return best?.value;
}

describe("native accent roles in tokens.css", () => {
  let css = "";
  beforeAll(() => {
    execFileSync("node", ["scripts/build.mjs"], { cwd: root, stdio: "pipe" });
    css = readFileSync(join(root, "dist/tokens.css"), "utf8");
  }, 60_000);

  const element = (attributes: Record<string, string | undefined>) => {
    const html = document.documentElement;
    for (const name of ["data-palette", "data-accent", "data-theme", "data-contrast"]) html.removeAttribute(name);
    for (const [name, value] of Object.entries(attributes)) if (value) html.setAttribute(name, value);
    return html;
  };

  const accents: (AccentName | undefined)[] = [
    undefined,
    "blue",
    ...(Object.keys(themes.adwaita.accents ?? {}) as AccentName[]),
  ];

  it.each(accents)("follows data-accent %s through theme, OS preference and contrast", (accent) => {
    for (const theme of [undefined, "light", "dark"]) {
      for (const osDark of [false, true]) {
        for (const contrast of [undefined, "normal", "high"]) {
          const mode = (theme ?? (osDark ? "dark" : "light")) as ColorMode;
          const want = themes.adwaita.accents?.[accent ?? "blue"]?.[mode] ?? themes.adwaita.color[mode];
          const html = element({
            "data-palette": "adwaita",
            "data-accent": accent,
            "data-theme": theme,
            "data-contrast": contrast,
          });
          const state = `theme=${theme} osDark=${osDark} contrast=${contrast}`;
          expect(cascadedValue(css, "--ds-color-accent-bg", html, osDark), state).toBe(want.accentBg);
          expect(cascadedValue(css, "--ds-color-accent-standalone", html, osDark), state).toBe(want.accentStandalone);
        }
      }
    }
  });

  it.each([undefined, "nordic"])("ignores data-accent under palette %s", (palette) => {
    const theme = themes[palette === "nordic" ? "nordic" : "folio"];
    for (const mode of ["light", "dark"] as ColorMode[]) {
      const html = element({ "data-palette": palette, "data-theme": mode, "data-accent": "teal", "data-contrast": "high" });
      expect(cascadedValue(css, "--ds-color-accent-bg", html, false)).toBe(theme.color[mode].accent);
      expect(cascadedValue(css, "--ds-color-accent", html, false)).toBe(theme.color[mode].accent);
    }
  });
});
