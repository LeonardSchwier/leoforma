export function isPlainKeyPress(event: {
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  isComposing: boolean;
  keyCode: number;
}): boolean {
  return !(
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    isImeKeyPress(event)
  );
}

export function isTypingKeyPress(event: {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  isComposing: boolean;
  keyCode: number;
  getModifierState(key: string): boolean;
}): boolean {
  if (isImeKeyPress(event) || event.metaKey) return false;
  if (Array.from(event.key).length !== 1) return false;
  if (event.altKey || event.ctrlKey) {
    return event.altKey && event.ctrlKey && event.getModifierState("AltGraph");
  }
  return true;
}

export function isImeKeyPress(event: {
  isComposing: boolean;
  keyCode: number;
}): boolean {
  return event.isComposing || event.keyCode === 229;
}
