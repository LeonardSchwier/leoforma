export const ACCENT_NAMES = [
  "blue",
  "teal",
  "green",
  "yellow",
  "orange",
  "red",
  "pink",
  "purple",
  "slate",
] as const;
export type AccentName = (typeof ACCENT_NAMES)[number];

export const WINDOW_BUTTONS = ["close", "minimize", "maximize"] as const;
export type WindowButton = (typeof WINDOW_BUTTONS)[number];

export const WINDOW_STATES = ["normal", "maximized", "tiled", "fullscreen", "solid"] as const;
export type WindowState = (typeof WINDOW_STATES)[number];

export interface ShellFont {
  family: string;
  sizePt: number;
  textScale: number;
}

export interface ShellAppearance {
  colorScheme: "light" | "dark";
  accentName: AccentName;
  contrast: "normal" | "high";
  reducedMotion: boolean;
  font: ShellFont;
  monospaceFont: ShellFont;
  buttonLayout: { start: WindowButton[]; end: WindowButton[] };
  windowState: WindowState;
  focused: boolean;
}

export const DEFAULT_SHELL_APPEARANCE: ShellAppearance = {
  colorScheme: "light",
  accentName: "blue",
  contrast: "normal",
  reducedMotion: false,
  font: { family: "Adwaita Sans", sizePt: 11, textScale: 1 },
  monospaceFont: { family: "Adwaita Mono", sizePt: 11, textScale: 1 },
  buttonLayout: { start: [], end: [] },
  windowState: "normal",
  focused: true,
};

const SHELL_ATTRIBUTES = [
  "data-theme",
  "data-accent",
  "data-contrast",
  "data-reduced-motion",
  "data-window-state",
  "data-backdrop",
  "data-window-buttons-start",
  "data-window-buttons-end",
] as const;

const SHELL_PROPERTIES = [
  "--ds-font-sans",
  "--ds-font-mono",
  "--ds-shell-font-size",
  "--ds-shell-text-scale",
] as const;

const FAMILY_PATTERN = /^[\p{L}\p{N} ._'-]+$/u;

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function inRange(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max
    ? value
    : fallback;
}

function family(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const name = value.trim();
  return name.length > 0 && name.length <= 100 && FAMILY_PATTERN.test(name) ? name : fallback;
}

function font(value: unknown, fallback: ShellFont): ShellFont {
  const raw = record(value);
  return {
    family: family(raw.family, fallback.family),
    sizePt: inRange(raw.sizePt, 4, 72, fallback.sizePt),
    textScale: inRange(raw.textScale, 0.5, 3, fallback.textScale),
  };
}

function buttons(value: unknown): WindowButton[] {
  if (!Array.isArray(value)) return [];
  const out: WindowButton[] = [];
  for (const item of value) {
    if ((WINDOW_BUTTONS as readonly unknown[]).includes(item) && !out.includes(item as WindowButton)) {
      out.push(item as WindowButton);
    }
  }
  return out;
}

export function sanitizeShellAppearance(raw: unknown): ShellAppearance | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const layout = record(r.buttonLayout);
  const defaults = DEFAULT_SHELL_APPEARANCE;
  return {
    colorScheme: r.colorScheme === "dark" ? "dark" : "light",
    accentName: oneOf(r.accentName, ACCENT_NAMES, defaults.accentName),
    contrast: r.contrast === "high" ? "high" : "normal",
    reducedMotion: r.reducedMotion === true,
    font: font(r.font, defaults.font),
    monospaceFont: font(r.monospaceFont, defaults.monospaceFont),
    buttonLayout: { start: buttons(layout.start), end: buttons(layout.end) },
    windowState: oneOf(r.windowState, WINDOW_STATES, defaults.windowState),
    focused: r.focused !== false,
  };
}

export function fontFamilyCss(name: string, kind: "sans" | "mono"): string {
  return kind === "mono" ? `"${name}", monospace` : `"${name}", system-ui, sans-serif`;
}

function setAttribute(root: HTMLElement, name: string, value: string | null): void {
  if (value === null) root.removeAttribute(name);
  else if (root.getAttribute(name) !== value) root.setAttribute(name, value);
}

export function applyShellAppearance(root: HTMLElement, appearance: ShellAppearance): void {
  const a = sanitizeShellAppearance(appearance) ?? DEFAULT_SHELL_APPEARANCE;
  setAttribute(root, "data-theme", a.colorScheme);
  setAttribute(root, "data-accent", a.accentName);
  setAttribute(root, "data-contrast", a.contrast);
  setAttribute(root, "data-reduced-motion", a.reducedMotion ? "" : null);
  setAttribute(root, "data-window-state", a.windowState);
  setAttribute(root, "data-backdrop", a.focused ? null : "");
  setAttribute(root, "data-window-buttons-start", a.buttonLayout.start.join(" ") || null);
  setAttribute(root, "data-window-buttons-end", a.buttonLayout.end.join(" ") || null);
  root.style.setProperty("--ds-font-sans", fontFamilyCss(a.font.family, "sans"));
  root.style.setProperty("--ds-font-mono", fontFamilyCss(a.monospaceFont.family, "mono"));
  root.style.setProperty("--ds-shell-font-size", `${a.font.sizePt}pt`);
  root.style.setProperty("--ds-shell-text-scale", String(a.font.textScale));
}

export function clearShellAppearance(root: HTMLElement): void {
  for (const name of SHELL_ATTRIBUTES) root.removeAttribute(name);
  for (const name of SHELL_PROPERTIES) root.style.removeProperty(name);
}

export interface WatchShellOptions {
  initialKey?: string;
  hookKey?: string;
  onChange?: (appearance: ShellAppearance) => void;
}

type ShellGlobals = Record<string, unknown>;

export function watchShellAppearance(win: Window = window, options: WatchShellOptions = {}): () => void {
  const { initialKey = "__LEOFORMA_SHELL__", hookKey = "__leoformaShellUpdate", onChange } = options;
  const root = win.document.documentElement;
  const globals = win as unknown as ShellGlobals;

  const update = (payload: unknown): void => {
    const next = sanitizeShellAppearance(payload);
    if (!next) return;
    applyShellAppearance(root, next);
    onChange?.(next);
  };

  update(globals[initialKey]);
  globals[hookKey] = update;

  return () => {
    if (globals[hookKey] === update) delete globals[hookKey];
  };
}
