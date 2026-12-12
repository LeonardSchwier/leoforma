import type { JSX } from "preact";
export declare const ICON_NAMES: readonly ["close", "chevronDown", "chevronRight", "menu", "search", "plus", "moreHorizontal", "check", "folder", "fileText", "bookmark", "bookmarkFilled", "tag", "graph", "settings", "command", "helpCircle", "warningTriangle", "alertCircle", "spinner", "panelRight", "columns", "code", "eye", "task", "collections", "outline", "swapGroups"];
export type IconName = (typeof ICON_NAMES)[number];
export interface IconProps {
    name: IconName;
    size?: number;
    className?: string;
    title?: string;
}
export declare function Icon({ name, size, className, title }: IconProps): JSX.Element;
