import type { AccentName } from "../shell.js";
export interface ColorRoles {
    canvas: string;
    panel: string;
    raised: string;
    sunken: string;
    hover: string;
    selected: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    borderStrong: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    onAccent: string;
    success: string;
    warning: string;
    danger: string;
    onDanger: string;
    focus: string;
    ornament: string;
    accentBg: string;
    accentStandalone: string;
}
export type AccentRoles = Pick<ColorRoles, "accent" | "accentHover" | "accentSoft" | "onAccent" | "focus" | "accentBg" | "accentStandalone">;
export type ThemeName = "folio" | "nordic" | "adwaita";
export type ColorMode = "light" | "dark";
export interface Elevation {
    low: string;
    high: string;
}
export interface ThemeScale {
    radius?: Partial<Record<keyof typeof radius, string>>;
    font?: Partial<Record<keyof typeof font, string>>;
    fontSize?: Partial<Record<keyof typeof fontSize, string>>;
    fontWeight?: Partial<Record<keyof typeof fontWeight, string>>;
    motion?: Partial<Record<keyof typeof motion, string>>;
    easing?: Partial<Record<keyof typeof easing, string>>;
}
export interface Theme {
    label: string;
    description: string;
    scale?: ThemeScale;
    color: Record<ColorMode, ColorRoles>;
    highContrast?: Record<ColorMode, ColorRoles>;
    accents?: Partial<Record<AccentName, Record<ColorMode, AccentRoles>>>;
    highContrastAccents?: Partial<Record<AccentName, Record<ColorMode, AccentRoles>>>;
    elevation: Record<ColorMode, Elevation>;
}
export declare const themes: Record<ThemeName, Theme>;
export declare const DEFAULT_THEME: ThemeName;
export declare const space: {
    readonly "0-5": "2px";
    readonly "1": "4px";
    readonly "1-5": "6px";
    readonly "2": "8px";
    readonly "3": "12px";
    readonly "4": "16px";
    readonly "5": "20px";
    readonly "6": "24px";
    readonly "8": "32px";
    readonly "10": "40px";
    readonly "12": "48px";
    readonly "16": "64px";
};
export declare const radius: {
    readonly sm: "4px";
    readonly md: "6px";
    readonly lg: "10px";
    readonly xl: "14px";
    readonly full: "999px";
};
export declare const font: {
    readonly sans: "\"Figtree\", -apple-system, \"Segoe UI\", \"Noto Sans\", sans-serif";
    readonly serif: "\"Literata\", ui-serif, Georgia, Cambria, \"Times New Roman\", serif";
    readonly mono: "\"Source Code Pro\", ui-monospace, monospace";
};
export declare const fontSize: {
    readonly xs: "0.75rem";
    readonly sm: "0.8125rem";
    readonly md: "0.875rem";
    readonly lg: "1rem";
    readonly xl: "1.25rem";
    readonly "2xl": "1.625rem";
    readonly "3xl": "2.25rem";
};
export declare const fontWeight: {
    readonly regular: "400";
    readonly medium: "500";
    readonly semibold: "600";
};
export declare const lineHeight: {
    readonly tight: "1.25";
    readonly normal: "1.5";
    readonly reading: "1.7";
};
export declare const motion: {
    readonly fast: "100ms";
    readonly popover: "160ms";
    readonly sheet: "200ms";
    readonly saved: "1500ms";
};
export declare const easing: {
    readonly standard: "cubic-bezier(0.2, 0, 0, 1)";
};
export declare const REDUCED_MOTION_DURATION = "1ms";
export declare const zIndex: {
    readonly popover: "1000";
    readonly dialog: "1100";
    readonly toast: "1200";
};
export declare function cssVarName(group: string, key: string): string;
export declare function colorVar(role: keyof ColorRoles): string;
export declare const tokens: {
    readonly themes: Record<ThemeName, Theme>;
    readonly defaultTheme: "folio";
    readonly space: {
        readonly "0-5": "2px";
        readonly "1": "4px";
        readonly "1-5": "6px";
        readonly "2": "8px";
        readonly "3": "12px";
        readonly "4": "16px";
        readonly "5": "20px";
        readonly "6": "24px";
        readonly "8": "32px";
        readonly "10": "40px";
        readonly "12": "48px";
        readonly "16": "64px";
    };
    readonly radius: {
        readonly sm: "4px";
        readonly md: "6px";
        readonly lg: "10px";
        readonly xl: "14px";
        readonly full: "999px";
    };
    readonly font: {
        readonly sans: "\"Figtree\", -apple-system, \"Segoe UI\", \"Noto Sans\", sans-serif";
        readonly serif: "\"Literata\", ui-serif, Georgia, Cambria, \"Times New Roman\", serif";
        readonly mono: "\"Source Code Pro\", ui-monospace, monospace";
    };
    readonly fontSize: {
        readonly xs: "0.75rem";
        readonly sm: "0.8125rem";
        readonly md: "0.875rem";
        readonly lg: "1rem";
        readonly xl: "1.25rem";
        readonly "2xl": "1.625rem";
        readonly "3xl": "2.25rem";
    };
    readonly fontWeight: {
        readonly regular: "400";
        readonly medium: "500";
        readonly semibold: "600";
    };
    readonly lineHeight: {
        readonly tight: "1.25";
        readonly normal: "1.5";
        readonly reading: "1.7";
    };
    readonly motion: {
        readonly fast: "100ms";
        readonly popover: "160ms";
        readonly sheet: "200ms";
        readonly saved: "1500ms";
    };
    readonly easing: {
        readonly standard: "cubic-bezier(0.2, 0, 0, 1)";
    };
    readonly zIndex: {
        readonly popover: "1000";
        readonly dialog: "1100";
        readonly toast: "1200";
    };
};
