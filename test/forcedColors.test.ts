import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "../src/styles/components.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

interface Rule {
  selectors: string[];
  declarations: Map<string, string>;
}

const normalize = (selector: string) => selector.replace(/\s+/g, " ").trim();

function parseRules(block: string): Rule[] {
  const rules: Rule[] = [];
  for (const match of block.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations = new Map<string, string>();
    for (const declaration of match[2]!.split(";")) {
      const colon = declaration.indexOf(":");
      if (colon < 0) continue;
      declarations.set(
        declaration.slice(0, colon).trim().toLowerCase(),
        declaration.slice(colon + 1).trim(),
      );
    }
    rules.push({
      selectors: match[1]!.split(",").map(normalize),
      declarations,
    });
  }
  return rules;
}

function mediaBlocks(source: string, query: RegExp): string[] {
  const blocks: string[] = [];
  for (const match of source.matchAll(query)) {
    let depth = 1;
    let index = match.index! + match[0].length;
    const start = index;
    while (depth > 0 && index < source.length) {
      if (source[index] === "{") depth += 1;
      else if (source[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push(source.slice(start, index - 1));
  }
  return blocks;
}

const forcedBlocks = mediaBlocks(css, /@media\s*\(\s*forced-colors\s*:\s*active\s*\)\s*\{/g);
const forcedRules = forcedBlocks.flatMap(parseRules);

const baseCss = forcedBlocks.reduce((rest, block) => rest.replace(block, ""), css);
const baseRules = parseRules(baseCss);

const REQUIRED: [string, string, string][] = [
  [".ds-switch-input::before", "background", "CanvasText"],
  [".ds-switch-input:checked", "background", "Highlight"],
  [".ds-switch-input:checked", "border-color", "Highlight"],
  [".ds-switch-input:checked::before", "background", "HighlightText"],
  ['.ds-btn[aria-busy="true"]:not(:disabled)', "color", "GrayText"],
  ['.ds-btn[aria-busy="true"]:not(:disabled)', "border-color", "GrayText"],
  [
    '.ds-icon-btn[aria-busy="true"]:not(:disabled):not(.ds-icon-btn-active)',
    "color",
    "GrayText",
  ],
  [".ds-icon-btn-active", "forced-color-adjust", "none"],
  [".ds-icon-btn-active", "background", "Highlight"],
  [".ds-icon-btn-active", "color", "HighlightText"],
  [".ds-icon-btn-active:focus-visible", "outline-color", "Highlight"],
  [".ds-tab", "border-bottom-color", "Canvas"],
  ['.ds-tab[aria-selected="true"]', "border-bottom-color", "Highlight"],
  ['.ds-segmented-option[aria-checked="true"]', "forced-color-adjust", "none"],
  ['.ds-segmented-option[aria-checked="true"]', "background", "Highlight"],
  ['.ds-segmented-option[aria-checked="true"]', "color", "HighlightText"],
  ['.ds-segmented-option[aria-checked="true"]', "border-right-color", "CanvasText"],
  [
    '.ds-segmented-option[aria-checked="true"]:focus-visible',
    "outline-color",
    "HighlightText",
  ],
];

const SYSTEM_COLORS = new Set([
  "Canvas",
  "CanvasText",
  "Highlight",
  "HighlightText",
  "ButtonFace",
  "ButtonText",
  "ButtonBorder",
  "GrayText",
  "LinkText",
  "Mark",
  "MarkText",
  "Field",
  "FieldText",
  "transparent",
]);

const COLOR_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "border-color",
  "border-bottom-color",
  "border-right-color",
  "outline-color",
]);

const STATE_SELECTOR =
  /\[aria-(selected|checked|pressed)="true"\]|:checked|-active(?![\w-])/;

function forcedValue(selector: string, property: string): string | undefined {
  return forcedRules
    .filter((rule) => rule.selectors.includes(selector))
    .map((rule) => rule.declarations.get(property))
    .filter((value): value is string => value !== undefined)
    .at(-1);
}

describe("forced-colors (Windows High Contrast)", () => {
  it("has a forced-colors block in the component stylesheet", () => {
    expect(forcedBlocks.length).toBeGreaterThan(0);
    expect(forcedRules.length).toBeGreaterThan(0);
  });

  it.each(REQUIRED)("%s sets %s to %s", (selector, property, value) => {
    expect(forcedValue(selector, property)).toBe(value);
  });

  it("covers every state selector in the base stylesheet", () => {
    const stateSelectors = [
      ...new Set(
        baseRules.flatMap((rule) => rule.selectors).filter((s) => STATE_SELECTOR.test(s)),
      ),
    ];
    expect(stateSelectors).toEqual(
      expect.arrayContaining([
        ".ds-icon-btn-active",
        ".ds-switch-input:checked",
        ".ds-switch-input:checked::before",
        '.ds-tab[aria-selected="true"]',
        '.ds-segmented-option[aria-checked="true"]',
      ]),
    );
    const covered = new Set(
      forcedRules
        .filter((rule) => [...rule.declarations.keys()].some((p) => COLOR_PROPERTIES.has(p)))
        .flatMap((rule) => rule.selectors),
    );
    const missing = stateSelectors.filter((selector) => !covered.has(selector));
    expect(missing).toEqual([]);
  });

  it("opts out of forced-color-adjust wherever text sits on a Highlight fill", () => {
    const textOnFill = forcedRules.filter(
      (rule) => rule.declarations.get("color") === "HighlightText",
    );
    expect(textOnFill.length).toBeGreaterThan(0);
    for (const rule of textOnFill) {
      expect(rule.declarations.get("forced-color-adjust"), rule.selectors.join(", ")).toBe("none");
    }
  });

  it("uses only system colors, which forced-colors mode keeps", () => {
    for (const rule of forcedRules) {
      for (const [property, value] of rule.declarations) {
        if (!COLOR_PROPERTIES.has(property)) continue;
        expect(SYSTEM_COLORS, `${rule.selectors.join(", ")} { ${property}: ${value} }`).toContain(
          value,
        );
      }
    }
  });
});

describe("Adwaita high contrast and forced-colors parity", () => {
  const section = css.slice(css.indexOf(':root[data-palette="adwaita"][data-contrast="high"] {'));
  const highBlock = section.slice(0, section.indexOf("@media (forced-colors: active)"));
  const highRules = parseRules(highBlock);

  it("styles high contrast only through custom properties, border colours and outline width", () => {
    expect(highRules.length).toBeGreaterThan(0);
    for (const rule of highRules) {
      for (const property of rule.declarations.keys()) {
        expect(["border-color", "outline-width"].includes(property) || property.startsWith("--"), property).toBe(true);
      }
    }
  });

  it("gives every focus ring the same width under forced colors as under data-contrast=high", () => {
    const widened = (rules: Rule[]) =>
      new Set(
        rules
          .filter((rule) => rule.declarations.get("outline-width") === "3px")
          .flatMap((rule) => rule.selectors)
          .map((selector) => selector.replace(/\[data-contrast="high"\]/, "")),
      );
    const high = widened(highRules);
    const forced = widened(forcedRules);
    expect(high.size).toBeGreaterThan(5);
    expect([...high].sort()).toEqual([...forced].sort());
  });
});
