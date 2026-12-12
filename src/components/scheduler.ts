/**
 * The one place that calls `setTimeout`. Real scheduling (a toast's
 * auto-dismiss, a tooltip's hover delay and grace period) goes through here;
 * the ESLint `no-restricted-globals` rule bans the global everywhere else.
 */
export type CancelScheduled = () => void;

/** Run `callback` after `ms` milliseconds. The returned function cancels it; calling it after the run, or twice, does nothing. */
export function schedule(callback: () => void, ms: number): CancelScheduled {
  const timer = setTimeout(callback, ms);
  return () => clearTimeout(timer);
}
