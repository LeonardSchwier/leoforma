# Shell appearance

Source: [`shell.ts`](../src/shell.ts).

A desktop shell (a Tauri or Electron host, a browser extension) knows things the page cannot read reliably: the dark or light setting, the accent colour, high contrast, reduced motion, the interface font, the window button layout and whether the window has focus. The shell contract is one typed payload for those facts and one function that turns it into attributes and CSS properties on `<html>`. It does not depend on the theme: any theme can read the attributes, and the Adwaita theme is the first to use them. Reading the system settings (for example from the XDG desktop portal) stays in the host app.

## Payload

```ts
interface ShellAppearance {
  colorScheme: "light" | "dark";
  accentName: "blue" | "teal" | "green" | "yellow" | "orange" | "red" | "pink" | "purple" | "slate";
  contrast: "normal" | "high";
  reducedMotion: boolean;
  font: { family: string; sizePt: number; textScale: number };
  monospaceFont: { family: string; sizePt: number; textScale: number };
  buttonLayout: { start: WindowButton[]; end: WindowButton[] };
  windowState: "normal" | "maximized" | "tiled" | "fullscreen" | "solid";
  focused: boolean;
}
```

`sanitizeShellAppearance(raw)` accepts untrusted input and returns a complete `ShellAppearance`, or `null` when the input is not an object. Unknown enum values fall back to the defaults in `DEFAULT_SHELL_APPEARANCE`. Font families must be plain names (letters, digits, spaces and `. _ ' -`, at most 100 characters), sizes and scales must be in range, and window buttons are limited to `close`, `minimize` and `maximize` without duplicates, so a payload cannot inject CSS.

## Apply it

```ts
import { applyShellAppearance } from "@leonardschwier/leoforma";

applyShellAppearance(document.documentElement, appearance);
```

| Payload | Result on `<html>` |
| --- | --- |
| `colorScheme` | `data-theme="light"` or `"dark"` (the mode the tokens already use) |
| `accentName` | `data-accent="blue"` and so on |
| `contrast` | `data-contrast="normal"` or `"high"` |
| `reducedMotion` | `data-reduced-motion` (present or absent); every `--ds-motion-*` token becomes `1ms` and the spinner and sheet animations are shortened or removed, in every theme |
| `windowState` | `data-window-state` |
| `focused` | `data-backdrop` present when the window is not focused |
| `buttonLayout` | `data-window-buttons-start` and `data-window-buttons-end`, space separated (absent when empty) |
| `font` | `--ds-font-sans`, `--ds-shell-font-size` (in `pt`) and `--ds-shell-text-scale`; the Adwaita theme multiplies its base font size by the scale |
| `monospaceFont` | `--ds-font-mono` |

`applyShellAppearance` never sets `data-palette`; the app chooses the theme. `clearShellAppearance(root)` removes everything it set, for example when the app leaves the shell.

## Live updates

```ts
import { watchShellAppearance } from "@leonardschwier/leoforma";

const stop = watchShellAppearance(window, { onChange: (a) => console.debug(a.colorScheme) });
```

`watchShellAppearance` applies `window.__LEOFORMA_SHELL__` if the host set it before the page scripts ran, and installs `window.__leoformaShellUpdate(payload)`. The host calls that function (for example through `webview.eval`) whenever a setting changes; invalid payloads are ignored. `initialKey` and `hookKey` rename the two globals. The returned function removes the hook, and only if it is still the one this call installed.

## Accent colours

With `data-palette="adwaita"`, `data-accent` recolours the accent roles (`--ds-color-accent`, `-accent-hover`, `-accent-soft`, `-on-accent` and `-focus`) for the nine GNOME accents, in light and dark. `blue` is the theme's own accent, so it needs no override. The colours start from the GNOME values and are darkened (light) or kept light with dark text (dark) until filled buttons, accent text and focus rings reach WCAG AA; `test/contrast.test.ts` checks every accent in both modes. They follow `data-theme`, or the operating system when it is absent. Folio and Nordic ignore `data-accent`.

Two more roles carry libadwaita's accent colours unchanged, for an app that has to look like a native GNOME app: `--ds-color-accent-bg` (libadwaita's `--accent-bg-color`, the background of filled controls) and `--ds-color-accent-standalone` (libadwaita's `--accent-color`, the accent as text or focus ring on a neutral surface). They follow the same attributes as the roles above, and `data-contrast="high"` does not change them, as in libadwaita. Text on `-accent-bg` is white, as libadwaita's `--accent-fg-color` is; do not use `--ds-color-on-accent` there, which is dark in dark mode. White on these backgrounds is between 3.0:1 (yellow) and 5.9:1 (purple), blue about 3.8:1, so only purple reaches WCAG AA for normal text. `-accent-standalone` reaches 4.5:1 on `canvas`, `panel` and `raised` and 3:1 on every surface, not the 7:1 of the high-contrast accent. Where an app does not need the native look, use `--ds-color-accent` and its companions, which meet AA. Components of this library use only those. Folio and Nordic set both new roles to their own accent.

| `data-accent` | `-accent-bg` | `-accent-standalone` light | dark |
|---|---|---|---|
| `blue` | `#3584e4` | `#0461be` | `#81d0ff` |
| `teal` | `#2190a4` | `#007184` | `#7bdff4` |
| `green` | `#3a944a` | `#15772e` | `#8de698` |
| `yellow` | `#c88800` | `#905300` | `#ffc057` |
| `orange` | `#ed5b00` | `#b62200` | `#ff9c5b` |
| `red` | `#e62d42` | `#c00023` | `#ff888c` |
| `pink` | `#d56199` | `#a2326c` | `#ffa0d8` |
| `purple` | `#9141ac` | `#8939a4` | `#fba7ff` |
| `slate` | `#6f8396` | `#526678` | `#bbd1e5` |

## High contrast

With `data-palette="adwaita"`, `data-contrast="high"` swaps the colour roles for a high-contrast palette in light and dark (white on black text and borders, dark blue or light blue accents), and `data-accent` picks one of nine high-contrast variants of the accent (blue is the palette's own); it follows `data-theme` or the operating system like the normal palette. Text and accent colours reach 7:1 on every surface (WCAG AAA; filled buttons and `-on-accent` text too), focus rings and borders 4.5:1, and `test/contrast.test.ts` checks that. High contrast also draws borders on fields and linked buttons at 60% of the text colour and widens focus rings from 2 px to 3 px. The wider ring is applied under `@media (forced-colors: active)` too, so Windows High Contrast and the GNOME high-contrast setting give the same ring; every other forced-colors rule is unchanged. Folio and Nordic ignore `data-contrast`.

## Not covered

`data-accent` and `data-contrast` are set for every theme, but only the Adwaita theme reads them, together with reduced motion, the font and the text scale.
