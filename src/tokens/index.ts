import type { AccentName } from "../shell";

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

export type AccentRoles = Pick<
  ColorRoles,
  | "accent"
  | "accentHover"
  | "accentSoft"
  | "onAccent"
  | "focus"
  | "accentBg"
  | "accentStandalone"
>;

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

const adwaitaAccents: Record<Exclude<AccentName, "blue">, Record<ColorMode, AccentRoles>> = {
  teal: {
    light: { accent: "#1a7383", accentHover: "#176876", accentSoft: "#e4eef0", onAccent: "#ffffff", focus: "#1a7383", accentBg: "#2190a4", accentStandalone: "#007184" },
    dark: { accent: "#7bdff4", accentHover: "#95e5f6", accentSoft: "#30444a", onAccent: "#1d1d20", focus: "#7bdff4", accentBg: "#2190a4", accentStandalone: "#7bdff4" },
  },
  green: {
    light: { accent: "#2f783c", accentHover: "#2a6c36", accentSoft: "#e6efe8", onAccent: "#ffffff", focus: "#2f783c", accentBg: "#3a944a", accentStandalone: "#15772e" },
    dark: { accent: "#8de698", accentHover: "#a4ebad", accentSoft: "#334538", onAccent: "#1d1d20", focus: "#8de698", accentBg: "#3a944a", accentStandalone: "#8de698" },
  },
  yellow: {
    light: { accent: "#8e6100", accentHover: "#805700", accentSoft: "#f1ece0", onAccent: "#ffffff", focus: "#8e6100", accentBg: "#c88800", accentStandalone: "#905300" },
    dark: { accent: "#ffc057", accentHover: "#ffcd79", accentSoft: "#4a3e2b", onAccent: "#1d1d20", focus: "#ffc057", accentBg: "#c88800", accentStandalone: "#ffc057" },
  },
  orange: {
    light: { accent: "#b64600", accentHover: "#a43f00", accentSoft: "#f6e9e0", onAccent: "#ffffff", focus: "#b64600", accentBg: "#ed5b00", accentStandalone: "#b62200" },
    dark: { accent: "#ff9c5b", accentHover: "#ffb07c", accentSoft: "#4a362c", onAccent: "#1d1d20", focus: "#ff9c5b", accentBg: "#ed5b00", accentStandalone: "#ff9c5b" },
  },
  red: {
    light: { accent: "#c82739", accentHover: "#b42333", accentSoft: "#f8e5e7", onAccent: "#ffffff", focus: "#c82739", accentBg: "#e62d42", accentStandalone: "#c00023" },
    dark: { accent: "#ff888c", accentHover: "#ffa0a3", accentSoft: "#4a3236", onAccent: "#1d1d20", focus: "#ff888c", accentBg: "#e62d42", accentStandalone: "#ff888c" },
  },
  pink: {
    light: { accent: "#a44b76", accentHover: "#94446a", accentSoft: "#f4e9ef", onAccent: "#ffffff", focus: "#a44b76", accentBg: "#d56199", accentStandalone: "#a2326c" },
    dark: { accent: "#ffa0d8", accentHover: "#ffb3e0", accentSoft: "#4a3745", onAccent: "#1d1d20", focus: "#ffa0d8", accentBg: "#d56199", accentStandalone: "#ffa0d8" },
  },
  purple: {
    light: { accent: "#9141ac", accentHover: "#833b9b", accentSoft: "#f2e8f5", onAccent: "#ffffff", focus: "#9141ac", accentBg: "#9141ac", accentStandalone: "#8939a4" },
    dark: { accent: "#fba7ff", accentHover: "#fcb9ff", accentSoft: "#49394d", onAccent: "#1d1d20", focus: "#fba7ff", accentBg: "#9141ac", accentStandalone: "#fba7ff" },
  },
  slate: {
    light: { accent: "#5b6b7b", accentHover: "#52606f", accentSoft: "#ebedef", onAccent: "#ffffff", focus: "#5b6b7b", accentBg: "#6f8396", accentStandalone: "#526678" },
    dark: { accent: "#bbd1e5", accentHover: "#c9daea", accentSoft: "#3d4147", onAccent: "#1d1d20", focus: "#bbd1e5", accentBg: "#6f8396", accentStandalone: "#bbd1e5" },
  },
};

const adwaitaHighContrastAccents: Record<Exclude<AccentName, "blue">, Record<ColorMode, AccentRoles>> = {
  teal: {
    light: { accent: "#0f434d", accentHover: "#0a2d33", accentSoft: "#e7eced", onAccent: "#ffffff", focus: "#0f434d", accentBg: "#2190a4", accentStandalone: "#007184" },
    dark: { accent: "#7bdff4", accentHover: "#a1e8f7", accentSoft: "#192d31", onAccent: "#000000", focus: "#a1e8f7", accentBg: "#2190a4", accentStandalone: "#7bdff4" },
  },
  green: {
    light: { accent: "#1b4523", accentHover: "#132f18", accentSoft: "#e8ece9", onAccent: "#ffffff", focus: "#1b4523", accentBg: "#3a944a", accentStandalone: "#15772e" },
    dark: { accent: "#8de698", accentHover: "#aeedb6", accentSoft: "#1c2e1e", onAccent: "#000000", focus: "#aeedb6", accentBg: "#3a944a", accentStandalone: "#8de698" },
  },
  yellow: {
    light: { accent: "#523800", accentHover: "#332300", accentSoft: "#eeebe6", onAccent: "#ffffff", focus: "#523800", accentBg: "#c88800", accentStandalone: "#905300" },
    dark: { accent: "#ffc057", accentHover: "#ffcf80", accentSoft: "#332611", onAccent: "#000000", focus: "#ffcf80", accentBg: "#c88800", accentStandalone: "#ffc057" },
  },
  orange: {
    light: { accent: "#6b2900", accentHover: "#4c1d00", accentSoft: "#f0eae6", onAccent: "#ffffff", focus: "#6b2900", accentBg: "#ed5b00", accentStandalone: "#b62200" },
    dark: { accent: "#ffbd91", accentHover: "#ffd5ba", accentSoft: "#33261d", onAccent: "#000000", focus: "#ffd5ba", accentBg: "#ed5b00", accentStandalone: "#ff9c5b" },
  },
  red: {
    light: { accent: "#781722", accentHover: "#5e121b", accentSoft: "#f2e8e9", onAccent: "#ffffff", focus: "#781722", accentBg: "#e62d42", accentStandalone: "#c00023" },
    dark: { accent: "#ffbabc", accentHover: "#ffe3e4", accentSoft: "#332526", onAccent: "#000000", focus: "#ffe3e4", accentBg: "#e62d42", accentStandalone: "#ff888c" },
  },
  pink: {
    light: { accent: "#602c45", accentHover: "#4b2236", accentSoft: "#efeaec", onAccent: "#ffffff", focus: "#602c45", accentBg: "#d56199", accentStandalone: "#a2326c" },
    dark: { accent: "#ffb5e1", accentHover: "#ffdef2", accentSoft: "#33242d", onAccent: "#000000", focus: "#ffdef2", accentBg: "#d56199", accentStandalone: "#ffa0d8" },
  },
  purple: {
    light: { accent: "#59286a", accentHover: "#472054", accentSoft: "#eeeaf0", onAccent: "#ffffff", focus: "#59286a", accentBg: "#9141ac", accentStandalone: "#8939a4" },
    dark: { accent: "#fcb2ff", accentHover: "#fddbff", accentSoft: "#322433", onAccent: "#000000", focus: "#fddbff", accentBg: "#9141ac", accentStandalone: "#fba7ff" },
  },
  slate: {
    light: { accent: "#353e47", accentHover: "#282f36", accentSoft: "#ebeced", onAccent: "#ffffff", focus: "#353e47", accentBg: "#6f8396", accentStandalone: "#526678" },
    dark: { accent: "#bbd1e5", accentHover: "#d9e5f0", accentSoft: "#252a2e", onAccent: "#000000", focus: "#d9e5f0", accentBg: "#6f8396", accentStandalone: "#bbd1e5" },
  },
};

export const themes: Record<ThemeName, Theme> = {
  folio: {
    label: "Folio",
    description:
      "The default theme. Warm and editorial: cream paper, ink navy, a gold ribbon.",
    color: {
      light: {
        canvas: "#f5efe3",
        panel: "#faf6ec",
        raised: "#fffdf7",
        sunken: "#ede6d6",
        hover: "#e9e1cf",
        selected: "#e5d9c0",
        text: "#1a2830",
        textSecondary: "#4a5559",
        textMuted: "#59625f",
        border: "#dcd3bf",
        borderStrong: "#8b8370",
        accent: "#785618",
        accentHover: "#5f4412",
        accentSoft: "#efe3c7",
        onAccent: "#fffdf7",
        success: "#2a6346",
        warning: "#75510c",
        danger: "#9c352c",
        onDanger: "#fffdf7",
        focus: "#1c5a74",
        ornament: "#bf9b5e",
        accentBg: "#785618",
        accentStandalone: "#785618",
      },
      dark: {
        canvas: "#131e25",
        panel: "#18252c",
        raised: "#1f2d35",
        sunken: "#0f181e",
        hover: "#27363e",
        selected: "#303e43",
        text: "#f2ebdd",
        textSecondary: "#c4bdae",
        textMuted: "#aca89b",
        border: "#2d3c44",
        borderStrong: "#73808a",
        accent: "#d9b879",
        accentHover: "#e7cb96",
        accentSoft: "#322f22",
        onAccent: "#17150e",
        success: "#82c29e",
        warning: "#dcad5e",
        danger: "#ee9288",
        onDanger: "#1d0f0d",
        focus: "#7fbdd5",
        ornament: "#c9a566",
        accentBg: "#d9b879",
        accentStandalone: "#d9b879",
      },
    },
    elevation: {
      light: {
        low: "0 1px 2px rgba(26, 40, 48, 0.08), 0 6px 18px rgba(26, 40, 48, 0.1)",
        high: "0 2px 4px rgba(26, 40, 48, 0.08), 0 18px 44px rgba(26, 40, 48, 0.18)",
      },
      dark: {
        low: "0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 22px rgba(0, 0, 0, 0.32)",
        high: "0 2px 4px rgba(0, 0, 0, 0.32), 0 20px 48px rgba(0, 0, 0, 0.44)",
      },
    },
  },
  nordic: {
    label: "Nordic",
    description:
      "A restrained cool theme: frost surfaces, fog blue accent, quiet borders, and a polar night dark companion.",
    color: {
      light: {
        canvas: "#f4f6f8",
        panel: "#f9fafb",
        raised: "#ffffff",
        sunken: "#ebeef1",
        hover: "#e5e9ed",
        selected: "#dbe3ea",
        text: "#232b33",
        textSecondary: "#4c5761",
        textMuted: "#59646e",
        border: "#e2e6ea",
        borderStrong: "#838d97",
        accent: "#42637c",
        accentHover: "#344f65",
        accentSoft: "#dfe8ef",
        onAccent: "#ffffff",
        success: "#35654f",
        warning: "#75591a",
        danger: "#963f3f",
        onDanger: "#ffffff",
        focus: "#2c607e",
        ornament: "#8fa6b8",
        accentBg: "#42637c",
        accentStandalone: "#42637c",
      },
      dark: {
        canvas: "#1b2028",
        panel: "#20262f",
        raised: "#272e38",
        sunken: "#171b22",
        hover: "#2d3540",
        selected: "#36404d",
        text: "#e6eaee",
        textSecondary: "#bcc4cc",
        textMuted: "#a6afb8",
        border: "#2c343e",
        borderStrong: "#747e89",
        accent: "#93b7d1",
        accentHover: "#abc8dd",
        accentSoft: "#2a3744",
        onAccent: "#12181e",
        success: "#92c7aa",
        warning: "#d9b871",
        danger: "#eba29b",
        onDanger: "#1e1111",
        focus: "#93c3e0",
        ornament: "#7f97a9",
        accentBg: "#93b7d1",
        accentStandalone: "#93b7d1",
      },
    },
    elevation: {
      light: {
        low: "0 1px 2px rgba(35, 43, 51, 0.05), 0 4px 12px rgba(35, 43, 51, 0.06)",
        high: "0 2px 4px rgba(35, 43, 51, 0.05), 0 12px 32px rgba(35, 43, 51, 0.1)",
      },
      dark: {
        low: "0 1px 2px rgba(0, 0, 0, 0.2), 0 4px 14px rgba(0, 0, 0, 0.22)",
        high: "0 2px 4px rgba(0, 0, 0, 0.22), 0 14px 36px rgba(0, 0, 0, 0.32)",
      },
    },
  },
  adwaita: {
    label: "Adwaita",
    description:
      "A GNOME and libadwaita look: grey sidebar surfaces, flat light panes, compact bordered buttons, a blue accent and an Adwaita-like dark mode. Uses the system font.",
    scale: {
      radius: { sm: "9px", md: "9px", lg: "12px", xl: "15px" },
      font: {
        sans: '"Adwaita Sans", Cantarell, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        mono: '"Adwaita Mono", "Source Code Pro", ui-monospace, monospace',
      },
      fontSize: { sm: "0.8333rem", md: "0.9167rem", lg: "1rem", xl: "1.3636rem" },
      fontWeight: { medium: "700", semibold: "700" },
      motion: { fast: "200ms", popover: "200ms", sheet: "200ms" },
      easing: { standard: "cubic-bezier(0.25, 0.46, 0.45, 0.94)" },
    },
    color: {
      light: {
        canvas: "#fafafb",
        panel: "#ebebed",
        raised: "#ffffff",
        sunken: "#e6e6e8",
        hover: "#ececed",
        selected: "#e2e2e3",
        text: "#323237",
        textSecondary: "#5a5a5e",
        textMuted: "#626266",
        border: "#dcdcde",
        borderStrong: "#858589",
        accent: "#1a67c8",
        accentHover: "#1a5fb4",
        accentSoft: "#e0ecfb",
        onAccent: "#ffffff",
        success: "#007538",
        warning: "#905400",
        danger: "#c30000",
        onDanger: "#ffffff",
        focus: "#0461be",
        ornament: "#99c1f1",
        accentBg: "#3584e4",
        accentStandalone: "#0461be",
      },
      dark: {
        canvas: "#222226",
        panel: "#2e2e32",
        raised: "#36363a",
        sunken: "#1d1d20",
        hover: "#313135",
        selected: "#3d3d40",
        text: "#ffffff",
        textSecondary: "#c8c8c9",
        textMuted: "#b2b2b3",
        border: "#434347",
        borderStrong: "#8a8a8e",
        accent: "#78aeed",
        accentHover: "#99c1f1",
        accentSoft: "#2b3b52",
        onAccent: "#1d1d20",
        success: "#78e9ab",
        warning: "#ffc252",
        danger: "#ff938c",
        onDanger: "#1d1d20",
        focus: "#81d0ff",
        ornament: "#62a0ea",
        accentBg: "#3584e4",
        accentStandalone: "#81d0ff",
      },
    },
    highContrast: {
    light: {
      canvas: "#ffffff",
      panel: "#f0f0f0",
      raised: "#ffffff",
      sunken: "#e6e6e6",
      hover: "#e0e0e0",
      selected: "#d0d0d0",
      text: "#000000",
      textSecondary: "#1a1a1a",
      textMuted: "#333333",
      border: "#595959",
      borderStrong: "#1a1a1a",
      accent: "#003f8f",
      accentHover: "#002f6b",
      accentSoft: "#e3edfb",
      onAccent: "#ffffff",
      success: "#005a26",
      warning: "#6e3e00",
      danger: "#8a0000",
      onDanger: "#ffffff",
      focus: "#003f8f",
      ornament: "#003f8f",
      accentBg: "#3584e4",
      accentStandalone: "#0461be",
    },
    dark: {
      canvas: "#000000",
      panel: "#1a1a1a",
      raised: "#121212",
      sunken: "#000000",
      hover: "#2a2a2a",
      selected: "#3a3a3a",
      text: "#ffffff",
      textSecondary: "#f0f0f0",
      textMuted: "#d6d6d6",
      border: "#a0a0a0",
      borderStrong: "#ffffff",
      accent: "#8cc4ff",
      accentHover: "#b3d7ff",
      accentSoft: "#0f2a4a",
      onAccent: "#000000",
      success: "#8cf2b4",
      warning: "#ffd36e",
      danger: "#ffa8a2",
      onDanger: "#000000",
      focus: "#b3d7ff",
      ornament: "#8cc4ff",
      accentBg: "#3584e4",
      accentStandalone: "#81d0ff",
    },
    },
    accents: adwaitaAccents,
    highContrastAccents: adwaitaHighContrastAccents,
    elevation: {
      light: {
        low: "0 0 0 1px rgb(0 0 6 / 0.03), 0 1px 3px 1px rgb(0 0 6 / 0.07), 0 2px 6px 2px rgb(0 0 6 / 0.03)",
        high: "0 0 14px 2px rgb(0 0 6 / 0.03), 0 0 5px 2px rgb(0 0 6 / 0.1), 0 0 0 1px rgb(0 0 0 / 0.05)",
      },
      dark: {
        low: "0 0 0 1px rgb(0 0 6 / 0.2), 0 1px 3px 1px rgb(0 0 6 / 0.36), 0 2px 6px 2px rgb(0 0 6 / 0.2)",
        high: "0 0 14px 2px rgb(0 0 6 / 0.2), 0 0 5px 2px rgb(0 0 6 / 0.36), 0 0 0 1px rgb(0 0 0 / 0.3)",
      },
    },
  },
};

export const DEFAULT_THEME: ThemeName = "folio";

export const space = {
  "0-5": "2px",
  "1": "4px",
  "1-5": "6px",
  "2": "8px",
  "3": "12px",
  "4": "16px",
  "5": "20px",
  "6": "24px",
  "8": "32px",
  "10": "40px",
  "12": "48px",
  "16": "64px",
} as const;

export const radius = {
  sm: "4px",
  md: "6px",
  lg: "10px",
  xl: "14px",
  full: "999px",
} as const;

export const font = {
  sans: '"Figtree", -apple-system, "Segoe UI", "Noto Sans", sans-serif',
  serif: '"Literata", ui-serif, Georgia, Cambria, "Times New Roman", serif',
  mono: '"Source Code Pro", ui-monospace, monospace',
} as const;

export const fontSize = {
  xs: "0.75rem",
  sm: "0.8125rem",
  md: "0.875rem",
  lg: "1rem",
  xl: "1.25rem",
  "2xl": "1.625rem",
  "3xl": "2.25rem",
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
} as const;

export const lineHeight = {
  tight: "1.25",
  normal: "1.5",
  reading: "1.7",
} as const;

export const motion = {
  fast: "100ms",
  popover: "160ms",
  sheet: "200ms",
  saved: "1500ms",
} as const;

export const easing = {
  standard: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

export const REDUCED_MOTION_DURATION = "1ms";

export const zIndex = {
  popover: "1000",
  dialog: "1100",
  toast: "1200",
} as const;

export function cssVarName(group: string, key: string): string {
  const kebab = key.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
  return `--ds-${group}-${kebab}`;
}

export function colorVar(role: keyof ColorRoles): string {
  return `var(${cssVarName("color", role)})`;
}

export const tokens = {
  themes,
  defaultTheme: DEFAULT_THEME,
  space,
  radius,
  font,
  fontSize,
  fontWeight,
  lineHeight,
  motion,
  easing,
  zIndex,
} as const;
