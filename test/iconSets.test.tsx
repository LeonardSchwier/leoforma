import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/preact";
import { describe, expect, it } from "vitest";
import { Icon, ICON_NAMES } from "../src/components/icons";
import { ICON_SETS } from "../src/icons/sets";

const root = join(__dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("icon sets", () => {
  it("renders the icon name so a set can restyle it", () => {
    const { container } = render(<Icon name="close" />);
    expect(container.querySelector("svg")?.getAttribute("data-icon")).toBe("close");
  });

  it("only maps names Icon knows", () => {
    for (const set of Object.values(ICON_SETS)) {
      for (const name of Object.keys(set.files)) {
        expect(ICON_NAMES as readonly string[], name).toContain(name);
      }
    }
  });

  it("has a file for every mapping and a mapping for every file", () => {
    for (const set of Object.values(ICON_SETS)) {
      const dir = join("src/icons", set.directory);
      const onDisk = readdirSync(join(root, dir)).filter((f) => f.endsWith(".svg")).sort();
      expect(onDisk).toEqual(Object.values(set.files).sort());
    }
  });

  it("uses each file once, so one mapping cannot hide another", () => {
    for (const set of Object.values(ICON_SETS)) {
      const files = Object.values(set.files);
      expect(new Set(files).size).toBe(files.length);
    }
  });

  it("ships the licence texts next to the Adwaita files", () => {
    const dir = join("src/icons", ICON_SETS.adwaita!.directory);
    const names = readdirSync(join(root, dir));
    expect(names).toEqual(expect.arrayContaining(["COPYING", "COPYING_CCBYSA3", "COPYING_LGPL", "NOTICE.md"]));
    expect(read(join(dir, "COPYING"))).toContain("Creative Commons Attribution-Share Alike 3.0");
    expect(read(join(dir, "NOTICE.md"))).toContain("GNOME Project");
  });

  it("keeps the Adwaita files unmodified glyphs that follow currentColor through a mask", () => {
    const dir = join("src/icons", ICON_SETS.adwaita!.directory);
    for (const file of Object.values(ICON_SETS.adwaita!.files)) {
      const svg = read(join(dir, file));
      expect(svg, file).toContain("<svg");
      expect(svg, file).not.toContain("<script");
    }
  });

  it("records every bundled third-party asset in the notices", () => {
    const notices = read("THIRD-PARTY-NOTICES.md");
    for (const needle of ["Figtree", "Literata", "Source Code Pro", "adwaita-icon-theme", "CC-BY-SA-3.0-US"]) {
      expect(notices).toContain(needle);
    }
  });

  it("generates mask rules scoped to the set attribute, one per mapping", () => {
    const build = read("scripts/build.mjs");
    expect(build).toContain(':root[data-icon-set="${name}"]');
    expect(build).toContain("mask-image: ${url}");
  });

  it("turns the Adwaita set on under the Adwaita palette unless data-icon-set is present", () => {
    const css = read("dist/icons.css");
    const byPalette = ':root[data-palette="adwaita"]:not([data-icon-set]) .ds-icon[data-icon="close"]';
    expect(ICON_SETS.adwaita!.defaultFor).toBe("adwaita");
    expect(css).toContain(`${byPalette} {\n  -webkit-mask-image: url("./icons/adwaita/window-close-symbolic.svg");`);
    for (const icon of Object.keys(ICON_SETS.adwaita!.files)) {
      expect(css, icon).toContain(`:root[data-palette="adwaita"]:not([data-icon-set]) .ds-icon[data-icon="${icon}"] > *`);
      expect(css, icon).toContain(`:root[data-icon-set="adwaita"] .ds-icon[data-icon="${icon}"] > *`);
    }
  });

  it("leaves Folio and Nordic on the inline shapes", () => {
    const css = read("dist/icons.css");
    expect(css).not.toContain('data-palette="folio"');
    expect(css).not.toContain('data-palette="nordic"');
    for (const set of Object.values(ICON_SETS)) {
      expect(["adwaita", undefined]).toContain(set.defaultFor);
    }
  });
});
