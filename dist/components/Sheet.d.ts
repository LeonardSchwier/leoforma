import type { ComponentChildren, JSX } from "preact";
import { type DialogDismissReason } from "./Dialog.js";
export type SheetDismissReason = DialogDismissReason;
export interface SheetProps {
    title: string;
    description?: ComponentChildren;
    children?: ComponentChildren;
    actions?: ComponentChildren;
    className?: string;
    closeOnEscape?: boolean;
    closeOnBackdrop?: boolean;
    restoreFocus?: boolean;
    initialFocusRef?: {
        current: HTMLElement | null;
    };
    showCloseButton?: boolean;
    closeLabel?: string;
    onDismiss: (reason: SheetDismissReason) => void;
}
export declare function Sheet({ className, showCloseButton, closeLabel, onDismiss, children, ...rest }: SheetProps): JSX.Element;
