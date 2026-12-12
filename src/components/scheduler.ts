/**
 * The one module that may call `setTimeout`. Real scheduling (a toast
 * auto-dismiss, a tooltip hover delay) goes through `schedule`, which returns
 * the function that cancels it.
 */
export function schedule(callback: () => void, ms: number): () => void {
  const timer = setTimeout(callback, ms);
  return () => clearTimeout(timer);
}
