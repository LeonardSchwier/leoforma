import type { IconName } from "../components/icons.js";
export interface IconSet {
    directory: string;
    defaultFor?: string;
    files: Partial<Record<IconName, string>>;
}
export declare const ICON_SETS: Record<string, IconSet>;
export type IconSetName = keyof typeof ICON_SETS;
