export declare const ACCENT_NAMES: readonly ["blue", "teal", "green", "yellow", "orange", "red", "pink", "purple", "slate"];
export type AccentName = (typeof ACCENT_NAMES)[number];
export declare const WINDOW_BUTTONS: readonly ["close", "minimize", "maximize"];
export type WindowButton = (typeof WINDOW_BUTTONS)[number];
export declare const WINDOW_STATES: readonly ["normal", "maximized", "tiled", "fullscreen", "solid"];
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
    buttonLayout: {
        start: WindowButton[];
        end: WindowButton[];
    };
    windowState: WindowState;
    focused: boolean;
}
export declare const DEFAULT_SHELL_APPEARANCE: ShellAppearance;
export declare function sanitizeShellAppearance(raw: unknown): ShellAppearance | null;
export declare function fontFamilyCss(name: string, kind: "sans" | "mono"): string;
export declare function applyShellAppearance(root: HTMLElement, appearance: ShellAppearance): void;
export declare function clearShellAppearance(root: HTMLElement): void;
export interface WatchShellOptions {
    initialKey?: string;
    hookKey?: string;
    onChange?: (appearance: ShellAppearance) => void;
}
export declare function watchShellAppearance(win?: Window, options?: WatchShellOptions): () => void;
