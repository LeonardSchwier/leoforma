export type OverlayDismissReason = "escape" | "backdrop" | "backbutton" | "close-button";
export interface OverlayStackEntry {
    id: string;
    isDismissible: () => boolean;
    dismiss: (reason: OverlayDismissReason) => void;
}
export declare function onOverlayPush(listener: (() => void) | null): void;
export declare function pushOverlay(entry: OverlayStackEntry): () => void;
export declare function isTopmostOverlay(id: string): boolean;
export declare function dismissTopOverlay(reason: OverlayDismissReason): boolean;
export declare function acquireScrollLock(): () => void;
export declare const FOCUSABLE_SELECTOR: string;
export declare function focusableElements(container: HTMLElement): HTMLElement[];
export declare function nextOverlayId(prefix: string): string;
export declare function resetOverlayStackForTests(): void;
