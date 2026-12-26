export declare function isPlainKeyPress(event: {
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    isComposing: boolean;
    keyCode: number;
}): boolean;
export declare function isTypingKeyPress(event: {
    key: string;
    altKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    isComposing: boolean;
    keyCode: number;
    getModifierState(key: string): boolean;
}): boolean;
export declare function isImeKeyPress(event: {
    isComposing: boolean;
    keyCode: number;
}): boolean;
