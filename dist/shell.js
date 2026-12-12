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
];
export const WINDOW_BUTTONS = ["close", "minimize", "maximize"];
export const WINDOW_STATES = ["normal", "maximized", "tiled", "fullscreen", "solid"];
export const DEFAULT_SHELL_APPEARANCE = {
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
];
const SHELL_PROPERTIES = [
    "--ds-font-sans",
    "--ds-font-mono",
    "--ds-shell-font-size",
    "--ds-shell-text-scale",
];
const FAMILY_PATTERN = /^[\p{L}\p{N} ._'-]+$/u;
function oneOf(value, allowed, fallback) {
    return typeof value === "string" && allowed.includes(value)
        ? value
        : fallback;
}
function record(value) {
    return value && typeof value === "object" && !Array.isArray(value)
        ? value
        : {};
}
function inRange(value, min, max, fallback) {
    return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max
        ? value
        : fallback;
}
function family(value, fallback) {
    if (typeof value !== "string")
        return fallback;
    const name = value.trim();
    return name.length > 0 && name.length <= 100 && FAMILY_PATTERN.test(name) ? name : fallback;
}
function font(value, fallback) {
    const raw = record(value);
    return {
        family: family(raw.family, fallback.family),
        sizePt: inRange(raw.sizePt, 4, 72, fallback.sizePt),
        textScale: inRange(raw.textScale, 0.5, 3, fallback.textScale),
    };
}
function buttons(value) {
    if (!Array.isArray(value))
        return [];
    const out = [];
    for (const item of value) {
        if (WINDOW_BUTTONS.includes(item) && !out.includes(item)) {
            out.push(item);
        }
    }
    return out;
}
export function sanitizeShellAppearance(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return null;
    const r = raw;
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
export function fontFamilyCss(name, kind) {
    return kind === "mono" ? `"${name}", monospace` : `"${name}", system-ui, sans-serif`;
}
function setAttribute(root, name, value) {
    if (value === null)
        root.removeAttribute(name);
    else if (root.getAttribute(name) !== value)
        root.setAttribute(name, value);
}
export function applyShellAppearance(root, appearance) {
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
export function clearShellAppearance(root) {
    for (const name of SHELL_ATTRIBUTES)
        root.removeAttribute(name);
    for (const name of SHELL_PROPERTIES)
        root.style.removeProperty(name);
}
export function watchShellAppearance(win = window, options = {}) {
    const { initialKey = "__LEOFORMA_SHELL__", hookKey = "__leoformaShellUpdate", onChange } = options;
    const root = win.document.documentElement;
    const globals = win;
    const update = (payload) => {
        const next = sanitizeShellAppearance(payload);
        if (!next)
            return;
        applyShellAppearance(root, next);
        onChange?.(next);
    };
    update(globals[initialKey]);
    globals[hookKey] = update;
    return () => {
        if (globals[hookKey] === update)
            delete globals[hookKey];
    };
}
