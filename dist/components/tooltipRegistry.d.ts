export interface ShowingTooltip {
    anchor: HTMLElement;
    dismiss: () => void;
}
export declare function registerShowingTooltip(entry: ShowingTooltip): () => void;
export declare function dismissShowingTooltipsWithin(container: HTMLElement): boolean;
