import { type OverlayDismissReason } from "./overlayStack.js";
export declare function useGlobalListener<K extends keyof DocumentEventMap>(target: "document" | "window", type: K, handler: (event: DocumentEventMap[K]) => void, options?: {
    capture?: boolean;
    enabled?: boolean;
}): void;
export interface OverlayEntryOptions {
    id: string;
    isDismissible: () => boolean;
    dismiss: (reason: OverlayDismissReason) => void;
    initialFocusRef: () => {
        current: HTMLElement | null;
    } | undefined;
    restoreFocus: () => boolean;
}
export declare function useOverlayEntry(surfaceRef: {
    current: HTMLElement | null;
}, options: OverlayEntryOptions): void;
export declare function useScrollLock(): void;
export declare function useShowingTooltip(anchorRef: {
    current: HTMLElement | null;
}, showing: boolean, dismiss: () => void): void;
export interface Timer {
    start: (callback: () => void, ms: number) => void;
    clear: () => void;
}
export declare function useTimer(): Timer;
export declare function useTimeout(callback: () => void, ms: number | undefined, resetKey: unknown): void;
export interface MenuPosition {
    left: number;
    top: number;
    maxHeight: number;
}
export declare function useMenuPosition(open: boolean, align: "start" | "end", triggerRef: {
    current: HTMLElement | null;
}, menuRef: {
    current: HTMLElement | null;
}, compute: (trigger: DOMRect, menu: DOMRect, align: "start" | "end") => MenuPosition): [MenuPosition | null, () => void];
export declare function useFocusMenuItem(menuRef: {
    current: HTMLElement | null;
}, ready: boolean, edgeRef: {
    current: "first" | "last";
}, pick: (menu: HTMLElement) => HTMLElement[]): void;
