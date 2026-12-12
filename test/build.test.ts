import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { themes, tokens } from "../src/tokens";

const root = join(__dirname, "..");
const dist = join(root, "dist");
const read = (name: string) => readFileSync(join(dist, name), "utf8");

describe("build output", () => {
  beforeAll(() => {
    execFileSync("node", ["scripts/build.mjs"], { cwd: root, stdio: "pipe" });
  }, 60_000);

  it("emits every token format, each from the same source", () => {
    expect(JSON.parse(read("tokens.json"))).toEqual(JSON.parse(JSON.stringify(tokens)));
    const css = read("tokens.css");
    expect(css).toContain(`--ds-color-canvas: ${themes.folio.color.light.canvas};`);
    expect(css).toContain(`--ds-color-canvas: ${themes.nordic.color.dark.canvas};`);
    expect(css).toContain(`--ds-color-canvas: ${themes.adwaita.color.light.canvas};`);
    expect(css).toContain(`--ds-space-4: ${tokens.space["4"]};`);
  });

  it("emits Adwaita accent overrides for light and dark, and none for Folio or Nordic", () => {
    const css = read("tokens.css");
    for (const [name, modes] of Object.entries(themes.adwaita.accents ?? {})) {
      const base = `:root[data-palette="adwaita"][data-accent="${name}"]`;
      expect(css).toContain(`${base} {\n  --ds-color-accent: ${modes.light.accent};`);
      expect(css).toContain(`${base}[data-theme="dark"] {\n  --ds-color-accent: ${modes.dark.accent};`);
      expect(css).toContain(`${base}:not([data-theme="light"]) {\n    --ds-color-accent: ${modes.dark.accent};`);
    }
    expect(css).not.toContain(':root[data-accent=');
    expect(css).not.toContain(':root[data-palette="nordic"][data-accent=');
    expect(themes.folio.accents).toBeUndefined();
    expect(themes.nordic.accents).toBeUndefined();
  });

  it("emits the Adwaita high-contrast palette for light and dark, after the dark mode blocks", () => {
    const css = read("tokens.css");
    const high = themes.adwaita.highContrast!;
    const base = ':root[data-palette="adwaita"][data-contrast="high"]';
    expect(css).toContain(`${base} {\n  color-scheme: light;\n  --ds-color-canvas: ${high.light.canvas};`);
    expect(css).toContain(`${base}[data-theme="dark"] {\n  color-scheme: dark;\n  --ds-color-canvas: ${high.dark.canvas};`);
    expect(css).toContain(`${base}:not([data-theme="light"]) {\n    color-scheme: dark;\n    --ds-color-canvas: ${high.dark.canvas};`);
    expect(css.indexOf(base)).toBeGreaterThan(css.indexOf(':root[data-palette="adwaita"][data-theme="dark"] {'));
    expect(css.indexOf(base)).toBeGreaterThan(css.lastIndexOf(':root[data-palette="adwaita"][data-accent="'));
    expect(css).not.toContain(':root[data-contrast=');
    expect(css).not.toContain('[data-palette="nordic"][data-contrast=');
  });

  it("emits per-accent high-contrast colours after the high-contrast palette, for every mode", () => {
    const css = read("tokens.css");
    const accents = themes.adwaita.highContrastAccents!;
    const high = ':root[data-palette="adwaita"][data-contrast="high"]';
    for (const [name, modes] of Object.entries(accents)) {
      const base = `${high}[data-accent="${name}"]`;
      expect(css).toContain(`${base} {\n  --ds-color-accent: ${modes.light!.accent};`);
      expect(css).toContain(`${base}[data-theme="dark"] {\n  --ds-color-accent: ${modes.dark!.accent};`);
      expect(css).toContain(`${base}:not([data-theme="light"]) {\n    --ds-color-accent: ${modes.dark!.accent};`);
      expect(css.indexOf(base)).toBeGreaterThan(css.indexOf(`${high} {`));
    }
    expect(css).not.toContain('[data-palette="nordic"][data-contrast="high"][data-accent');
    expect(css).not.toContain('[data-palette="folio"][data-contrast="high"][data-accent');
  });

  it("selects themes through OS preference, data-theme, and data-palette", () => {
    const css = read("tokens.css");
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain(':root:not([data-theme="light"])');
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain(':root[data-palette="nordic"]:not([data-theme="light"])');
    expect(css).toContain(':root[data-palette="nordic"][data-theme="dark"]');
    expect(css).toContain(':root[data-palette="adwaita"]:not([data-theme="light"])');
    expect(css).toContain(':root[data-palette="adwaita"][data-theme="dark"]');
  });

  it("collapses motion under prefers-reduced-motion", () => {
    const css = read("tokens.css");
    const block = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const key of Object.keys(tokens.motion)) {
      expect(block).toContain(`--ds-motion-${key}: 1ms;`);
    }
  });

  it("references no remote resource and only bundled font and icon files", () => {
    for (const file of ["tokens.css", "fonts.css", "components.css", "icons.css", "styles.css"]) {
      const urls = [...read(file).matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]!);
      for (const url of urls) {
        expect(url).toMatch(/^\.\/(fonts|icons)\//);
        expect(existsSync(join(dist, url))).toBe(true);
      }
      expect(read(file)).not.toMatch(/@import|https?:\/\//);
    }
  });

  it("ships a license next to every font family", () => {
    const files = readdirSync(join(dist, "fonts"));
    for (const family of ["Figtree", "Literata", "SourceCodePro"]) {
      expect(files.some((f) => f.startsWith(`${family}-LICENSE`))).toBe(true);
    }
  });

  it("ships the icon licences and files that icons.css points to", () => {
    const files = readdirSync(join(dist, "icons/adwaita"));
    expect(files).toEqual(expect.arrayContaining(["COPYING", "COPYING_CCBYSA3", "COPYING_LGPL", "NOTICE.md"]));
    expect(read("styles.css")).toContain(read("icons.css"));
  });

  it("keeps preact the only runtime import", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(pkg.dependencies).toBeUndefined();
    expect(Object.keys(pkg.peerDependencies)).toEqual(["preact"]);

    const visit = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? visit(join(dir, entry.name))
          : entry.name.endsWith(".js")
            ? [join(dir, entry.name)]
            : [],
      );
    for (const file of visit(dist)) {
      const specifiers = [
        ...readFileSync(file, "utf8").matchAll(/from\s+"([^"]+)"/g),
      ].map((m) => m[1]!);
      for (const specifier of specifiers) {
        expect(specifier).toMatch(/^(preact(\/.*)?|\.{1,2}\/.*)$/);
      }
    }
  });

  it("uses import paths a native ESM consumer can resolve", () => {
    const index = read("index.js");
    expect(index).toMatch(/from "\.\/tokens\/index\.js"/);
  });
});

describe("public API", () => {
  it("keeps the tooltip registry internal", async () => {
    const publicApi = await import("../src/index");
    const registry = await import("../src/components/tooltipRegistry");
    const internalNames = Object.keys(registry);
    expect(internalNames.length).toBeGreaterThan(0);
    expect(Object.keys(publicApi).filter((name) => internalNames.includes(name))).toEqual([]);
  });
});
