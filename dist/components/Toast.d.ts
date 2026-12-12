import type { ComponentChildren, JSX } from "preact";
export type ToastTone = "neutral" | "success" | "warning" | "danger";
export interface ToastItem {
    id: string;
    message: ComponentChildren;
    tone?: ToastTone;
    duration?: number;
}
export interface ToastRegionProps {
    toasts: readonly ToastItem[];
    onDismiss: (id: string) => void;
    label?: string;
    dismissLabel?: string;
}
export declare function ToastRegion({ toasts, onDismiss, label, dismissLabel, }: ToastRegionProps): JSX.Element;
