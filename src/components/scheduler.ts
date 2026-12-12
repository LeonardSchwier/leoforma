export type CancelScheduled = () => void;

export function schedule(callback: () => void, ms: number): CancelScheduled {
  const timer = setTimeout(callback, ms);
  return () => clearTimeout(timer);
}
