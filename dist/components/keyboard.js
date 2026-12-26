export function isPlainKeyPress(event) {
    return !(event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        isImeKeyPress(event));
}
export function isTypingKeyPress(event) {
    if (isImeKeyPress(event) || event.metaKey)
        return false;
    if (Array.from(event.key).length !== 1)
        return false;
    if (event.altKey || event.ctrlKey) {
        return event.altKey && event.ctrlKey && event.getModifierState("AltGraph");
    }
    return true;
}
export function isImeKeyPress(event) {
    return event.isComposing || event.keyCode === 229;
}
