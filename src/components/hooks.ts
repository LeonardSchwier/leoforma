import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { schedule, type CancelScheduled } from "./scheduler";
import {
  acquireScrollLock,
  focusableElements,
  pushOverlay,
  type OverlayDismissReason,
} from "./overlayStack";
import { registerShowingTooltip } from "./tooltipRegistry";

export function useGlobalListener<K extends keyof DocumentEventMap>(
  target: "document" | "window",
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  options: { capture?: boolean; enabled?: boolean } = {},
): void {
  const { capture = false, enabled = true } = options;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useLayoutEffect(() => {
    if (!enabled) return;
    const element: EventTarget = target === "document" ? document : window;
    const listener = (event: Event) =>
      handlerRef.current(event as DocumentEventMap[K]);
    element.addEventListener(type, listener, capture);
    return () => element.removeEventListener(type, listener, capture);
  }, [target, type, capture, enabled]);
}

export interface OverlayEntryOptions {
  id: string;
  isDismissible: () => boolean;
  dismiss: (reason: OverlayDismissReason) => void;
  initialFocusRef: () => { current: HTMLElement | null } | undefined;
  restoreFocus: () => boolean;
}

export function useOverlayEntry(
  surfaceRef: { current: HTMLElement | null },
  options: OverlayEntryOptions,
): void {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const { id, isDismissible, dismiss } = optionsRef.current;
    const popOverlay = pushOverlay({ id, isDismissible, dismiss });
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const initial =
      optionsRef.current.initialFocusRef()?.current ??
      focusableElements(surface)[0] ??
      surface;
    initial.focus();
    return () => {
      popOverlay();
      if (optionsRef.current.restoreFocus() && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [surfaceRef]);
}

export function useScrollLock(): void {
  useLayoutEffect(() => acquireScrollLock(), []);
}

export function useShowingTooltip(
  anchorRef: { current: HTMLElement | null },
  showing: boolean,
  dismiss: () => void,
): void {
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!showing || !anchor) return;
    return registerShowingTooltip({ anchor, dismiss: () => dismissRef.current() });
  }, [anchorRef, showing]);
}

export interface Timer {
  start: (callback: () => void, ms: number) => void;
  clear: () => void;
}

export function useTimer(): Timer {
  const timerRef = useRef<Timer | undefined>(undefined);
  if (!timerRef.current) {
    let cancel: CancelScheduled | undefined;
    const clear = () => {
      cancel?.();
      cancel = undefined;
    };
    timerRef.current = {
      clear,
      start: (callback, ms) => {
        clear();
        cancel = schedule(() => {
          cancel = undefined;
          callback();
        }, ms);
      },
    };
  }
  const timer = timerRef.current;
  useLayoutEffect(() => timer.clear, [timer]);
  return timer;
}

export function useTimeout(
  callback: () => void,
  ms: number | undefined,
  resetKey: unknown,
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  useEffect(() => {
    if (ms === undefined) return;
    return schedule(() => callbackRef.current(), ms);
  }, [ms, resetKey]);
}

export interface MenuPosition {
  left: number;
  top: number;
  maxHeight: number;
}

export function useMenuPosition(
  open: boolean,
  align: "start" | "end",
  triggerRef: { current: HTMLElement | null },
  menuRef: { current: HTMLElement | null },
  compute: (
    trigger: DOMRect,
    menu: DOMRect,
    align: "start" | "end",
  ) => MenuPosition,
): [MenuPosition | null, () => void] {
  const [position, setPosition] = useState<MenuPosition | null>(null);
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    setPosition(
      compute(
        triggerRef.current.getBoundingClientRect(),
        menuRef.current.getBoundingClientRect(),
        align,
      ),
    );
  }, [align, open, triggerRef, menuRef]);
  return [position, () => setPosition(null)];
}

export function useFocusMenuItem(
  menuRef: { current: HTMLElement | null },
  ready: boolean,
  edgeRef: { current: "first" | "last" },
  pick: (menu: HTMLElement) => HTMLElement[],
): void {
  useLayoutEffect(() => {
    if (!ready || !menuRef.current) return;
    const available = pick(menuRef.current);
    const target =
      edgeRef.current === "last" ? available[available.length - 1] : available[0];
    target?.focus();
  }, [ready, menuRef, edgeRef]);
}
