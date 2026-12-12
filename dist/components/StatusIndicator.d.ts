import type { ComponentChildren, JSX } from "preact";
import { type IconName } from "./icons.js";
export type StatusIndicatorVariant = "neutral" | "progress" | "success" | "warning" | "danger";
export type StatusIndicatorSize = "sm" | "md";
export type StatusIndicatorLive = "off" | "polite" | "assertive";
export interface StatusIndicatorProps {
    children: ComponentChildren;
    variant?: StatusIndicatorVariant;
    size?: StatusIndicatorSize;
    live?: StatusIndicatorLive;
    icon?: IconName | false;
    title?: string;
    className?: string;
}
export declare function StatusIndicator({ children, variant, size, live, icon, title, className, }: StatusIndicatorProps): JSX.Element;
