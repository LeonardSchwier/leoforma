import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themes, type ColorMode, type ColorRoles, type ThemeName } from "../src/tokens";
import { contrastRatio } from "../src/tokens/contrast";
import type { AccentName } from "../src/shell";

type Role = keyof ColorRoles;
const SURFACES: Role[] = ["canvas", "panel", "raised", "sunken", "hover", "selected"];
const CONTROL_SURFACES: Role[] = ["canvas", "panel", "raised"];

const PAIRS: [Role, Role, number][] = [
  ...SURFACES.flatMap((s): [Role, Role, number][] => [
    ["text", s, 4.5],
    ["textSecondary", s, 4.5],
    ["textMuted", s, 4.5],
  ]),
  ...CONTROL_SURFACES.flatMap((s): [Role, Role, number][] => [
    ["accent", s, 4.5],
    ["success", s, 4.5],
    ["warning", s, 4.5],
    ["danger", s, 4.5],
    ["focus", s, 3],
    ["borderStrong", s, 3],
  ]),
  ["onAccent", "accent", 4.5],
  ["onAccent", "accentHover", 4.5],
  ["onDanger", "danger", 4.5],
  ["accent", "accentSoft", 4.5],
  ["text", "accentSoft", 4.5],
];

describe("WCAG AA contrast", () => {
  for (const themeName of Object.keys(themes) as ThemeName[]) {
    for (const mode of ["light", "dark"] as ColorMode[]) {
      const roles = themes[themeName].color[mode];
      describe(`${themeName} ${mode}`, () => {
        it.each(PAIRS)("%s on %s reaches %d:1", (fg, bg, min) => {
          expect(contrastRatio(roles[fg], roles[bg])).toBeGreaterThanOrEqual(min);
        });
      });
    }
  }
});

describe("contrastRatio", () => {
  it("matches the WCAG reference points", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("rejects anything but six digit hex, so a typo cannot pass silently", () => {
    expect(() => contrastRatio("red", "#ffffff")).toThrow(/six digit hex/);
  });
});

function blend(foreground: string, background: string, alpha: number): string {
  const channel = (hex: string, index: number) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  const mixed = [0, 1, 2].map((index) =>
    Math.round(alpha * channel(foreground, index) + (1 - alpha) * channel(background, index)),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

describe("busy button focus ring", () => {
  const css = readFileSync(join(__dirname, "../src/styles/components.css"), "utf8");
  const rule = /\.ds-btn\[aria-busy="true"\]:not\(:disabled\),\s*\.ds-icon-btn\[aria-busy="true"\]:not\(:disabled\)\s*\{([^}]*)\}/.exec(
    css,
  );
  const opacity = Number(/opacity:\s*([\d.]+)\s*;/.exec(rule?.[1] ?? "")?.[1]);

  it("dims a busy button by a number the stylesheet really sets", () => {
    expect(rule, "busy rule not found in components.css").not.toBeNull();
    expect(opacity).toBeGreaterThan(0.5);
    expect(opacity).toBeLessThanOrEqual(1);
  });

  for (const themeName of Object.keys(themes) as ThemeName[]) {
    for (const mode of ["light", "dark"] as ColorMode[]) {
      it.each(CONTROL_SURFACES)(`${themeName} ${mode}: dimmed ring on %s reaches 3:1`, (surface) => {
        const roles = themes[themeName].color[mode];
        const ring = blend(roles.focus, roles[surface], opacity);
        expect(contrastRatio(ring, roles[surface])).toBeGreaterThanOrEqual(3);
      });
    }
  }
});

describe("Adwaita accent colours", () => {
  const accents = themes.adwaita.accents ?? {};
  const names = Object.keys(accents) as AccentName[];
  const ACCENT_PAIRS = PAIRS.filter(([fg, bg]) => /ccent|focus/.test(fg + bg));

  it("covers the eight non-default GNOME accents", () => {
    expect([...names].sort()).toEqual(
      ["green", "orange", "pink", "purple", "red", "slate", "teal", "yellow"],
    );
  });

  for (const name of names) {
    for (const mode of ["light", "dark"] as ColorMode[]) {
      const roles: ColorRoles = { ...themes.adwaita.color[mode], ...accents[name]![mode] };
      describe(`${name} ${mode}`, () => {
        it.each(ACCENT_PAIRS)("%s on %s reaches %d:1", (fg, bg, min) => {
          expect(contrastRatio(roles[fg], roles[bg])).toBeGreaterThanOrEqual(min);
        });
      });
    }
  }
});

describe("Adwaita high contrast", () => {
  const HIGH_PAIRS: [Role, Role, number][] = [
    ...SURFACES.flatMap((s): [Role, Role, number][] => [
      ["text", s, 7],
      ["textSecondary", s, 7],
      ["textMuted", s, 7],
    ]),
    ...CONTROL_SURFACES.flatMap((s): [Role, Role, number][] => [
      ["accent", s, 7],
      ["success", s, 7],
      ["warning", s, 7],
      ["danger", s, 7],
      ["focus", s, 4.5],
      ["border", s, 4.5],
      ["borderStrong", s, 4.5],
    ]),
    ["onAccent", "accent", 7],
    ["onAccent", "accentHover", 7],
    ["onDanger", "danger", 7],
    ["accent", "accentSoft", 7],
    ["text", "accentSoft", 7],
  ];

  for (const mode of ["light", "dark"] as ColorMode[]) {
    const roles = themes.adwaita.highContrast![mode];
    describe(mode, () => {
      it.each(HIGH_PAIRS)("%s on %s reaches %d:1", (fg, bg, min) => {
        expect(contrastRatio(roles[fg], roles[bg])).toBeGreaterThanOrEqual(min);
      });

      it("is stronger than the normal palette for text and borders", () => {
        const normal = themes.adwaita.color[mode];
        expect(contrastRatio(roles.border, roles.canvas)).toBeGreaterThan(
          contrastRatio(normal.border, normal.canvas),
        );
        expect(contrastRatio(roles.textMuted, roles.canvas)).toBeGreaterThan(
          contrastRatio(normal.textMuted, normal.canvas),
        );
      });
    });
  }

  it("is set by Adwaita only", () => {
    expect(themes.folio.highContrast).toBeUndefined();
    expect(themes.nordic.highContrast).toBeUndefined();
  });
});

describe("Adwaita high-contrast accent colours", () => {
  const accents = themes.adwaita.highContrastAccents ?? {};
  const names = Object.keys(accents) as AccentName[];
  const ACCENT_PAIRS: [Role, Role, number][] = [
    ...CONTROL_SURFACES.flatMap((s): [Role, Role, number][] => [
      ["accent", s, 7],
      ["focus", s, 4.5],
    ]),
    ["onAccent", "accent", 7],
    ["onAccent", "accentHover", 7],
    ["accent", "accentSoft", 7],
    ["text", "accentSoft", 7],
  ];

  it("covers the same accents as the normal palette", () => {
    expect([...names].sort()).toEqual(Object.keys(themes.adwaita.accents ?? {}).sort());
  });

  for (const name of names) {
    for (const mode of ["light", "dark"] as ColorMode[]) {
      const roles: ColorRoles = { ...themes.adwaita.highContrast![mode], ...accents[name]![mode] };
      describe(`${name} ${mode}`, () => {
        it.each(ACCENT_PAIRS)("%s on %s reaches %d:1", (fg, bg, min) => {
          expect(contrastRatio(roles[fg], roles[bg])).toBeGreaterThanOrEqual(min);
        });

        it("keeps the accent on the other high-contrast surfaces at 7:1", () => {
          for (const surface of SURFACES) {
            expect(contrastRatio(roles.accent, roles[surface]), surface).toBeGreaterThanOrEqual(7);
          }
        });
      });
    }
  }

  it("is set by Adwaita only", () => {
    expect(themes.folio.highContrastAccents).toBeUndefined();
    expect(themes.nordic.highContrastAccents).toBeUndefined();
  });
});

// libadwaita's own accent colours, unadjusted: [accent-bg, standalone light, standalone dark].
const LIBADWAITA: Record<AccentName, [string, string, string]> = {
  blue: ["#3584e4", "#0461be", "#81d0ff"],
  teal: ["#2190a4", "#007184", "#7bdff4"],
  green: ["#3a944a", "#15772e", "#8de698"],
  yellow: ["#c88800", "#905300", "#ffc057"],
  orange: ["#ed5b00", "#b62200", "#ff9c5b"],
  red: ["#e62d42", "#c00023", "#ff888c"],
  pink: ["#d56199", "#a2326c", "#ffa0d8"],
  purple: ["#9141ac", "#8939a4", "#fba7ff"],
  slate: ["#6f8396", "#526678", "#bbd1e5"],
};

describe("native libadwaita accent roles", () => {
  const rolesFor = (name: AccentName, mode: ColorMode, high: boolean): ColorRoles => ({
    ...(high ? themes.adwaita.highContrast! : themes.adwaita.color)[mode],
    ...(high ? themes.adwaita.highContrastAccents : themes.adwaita.accents)?.[name]?.[mode],
  });

  for (const name of Object.keys(LIBADWAITA) as AccentName[]) {
    for (const mode of ["light", "dark"] as ColorMode[]) {
      for (const high of [false, true]) {
        describe(`${name} ${mode}${high ? " high contrast" : ""}`, () => {
          const roles = rolesFor(name, mode, high);
          const [bg, light, dark] = LIBADWAITA[name];

          it("has exactly libadwaita's values, also under high contrast", () => {
            expect(roles.accentBg).toBe(bg);
            expect(roles.accentStandalone).toBe(mode === "light" ? light : dark);
          });

          // 3:1, not 4.5:1: libadwaita's white on blue is 3.8:1 and on yellow 3.0:1.
          it("keeps white on the accent background at 3:1", () => {
            expect(contrastRatio("#ffffff", roles.accentBg)).toBeGreaterThanOrEqual(3);
          });

          it("reaches 4.5:1 standalone on control surfaces and 3:1 on every surface", () => {
            for (const surface of SURFACES) {
              const min = CONTROL_SURFACES.includes(surface) ? 4.5 : 3;
              expect(contrastRatio(roles.accentStandalone, roles[surface]), surface).toBeGreaterThanOrEqual(min);
            }
          });
        });
      }
    }
  }

  for (const themeName of ["folio", "nordic"] as ThemeName[]) {
    it.each(["light", "dark"] as ColorMode[])(`${themeName} %s: both roles are the theme's own accent`, (mode) => {
      const roles = themes[themeName].color[mode];
      expect(roles.accentBg).toBe(roles.accent);
      expect(roles.accentStandalone).toBe(roles.accent);
    });
  }
});
