import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themes } from "../src/tokens";

const SECTION = "Adwaita theme (data-palette=\"adwaita\")";
const css = readFileSync(join(__dirname, "../src/styles/components.css"), "utf8");
const section = css.slice(css.lastIndexOf("/*", css.indexOf(SECTION)));
const built = (name: string) => readFileSync(join(__dirname, "../dist", name), "utf8");

describe("Adwaita theme", () => {
  it("only styles components under its own palette attribute, so Folio and Nordic are untouched", () => {
    const rules = section
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/(?:^|\})\s*([^{}@]+)\{/g);
    const selectors = [...rules].flatMap((m) => m[1]!.split(",").map((s) => s.trim()));
    expect(selectors.length).toBeGreaterThan(20);
    for (const selector of selectors) {
      expect(selector, selector).toContain(':root[data-palette="adwaita"]');
    }
  });

  it("changes nothing of Folio or Nordic: their scales are not overridden", () => {
    expect(themes.folio.scale).toBeUndefined();
    expect(themes.nordic.scale).toBeUndefined();
  });

  it("emits the scale overrides under the palette attribute only", () => {
    const tokens = built("tokens.css");
    expect(tokens).toContain(':root[data-palette="adwaita"] {\n  --ds-radius-sm: 9px;');
    expect(tokens).toContain("--ds-font-weight-medium: 700;");
    const defaults = tokens.slice(0, tokens.indexOf(':root[data-palette="nordic"]'));
    expect(defaults).toContain("--ds-radius-sm: 4px;");
    expect(defaults).toContain("--ds-font-weight-medium: 500;");
  });

  it("lets prefers-reduced-motion win over the theme's longer motion", () => {
    const tokens = built("tokens.css");
    const reduced = tokens.slice(tokens.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain(":root[data-palette]");
    expect(reduced).toContain("--ds-motion-fast: 1ms;");
    expect(tokens.indexOf(':root[data-palette="adwaita"] {\n  --ds-radius-sm')).toBeLessThan(
      tokens.lastIndexOf("@media (prefers-reduced-motion: reduce)"),
    );
  });

  it("uses the system font and bundles no font of its own", () => {
    const sans = themes.adwaita.scale?.font?.sans ?? "";
    expect(sans.startsWith('"Adwaita Sans"')).toBe(true);
    expect(sans).toContain("system-ui");
  });
});
