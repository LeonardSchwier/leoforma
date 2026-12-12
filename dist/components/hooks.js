import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { schedule } from "./scheduler.js";
import { acquireScrollLock, focusableElements, pushOverlay, } from "./overlayStack.js";
import { registerShowingTooltip } from "./tooltipRegistry.js";
export function useGlobalListener(target, type, handler, options = {}) {
    const { capture = false, enabled = true } = options;
    const handlerRef = useRef(handler);
    handlerRef.current = handler;
    useLayoutEffect(() => {
        if (!enabled)
            return;
        const element = target === "document" ? document : window;
        const listener = (event) => handlerRef.current(event);
        element.addEventListener(type, listener, capture);
        return () => element.removeEventListener(type, listener, capture);
    }, [target, type, capture, enabled]);
}
export function useOverlayEntry(surfaceRef, options) {
    const optionsRef = useRef(options);
    optionsRef.current = options;
    useLayoutEffect(() => {
        const surface = surfaceRef.current;
        if (!surface)
            return;
        const { id, isDismissible, dismiss } = optionsRef.current;
        const popOverlay = pushOverlay({ id, isDismissible, dismiss });
        const previouslyFocused = document.activeElement;
        const initial = optionsRef.current.initialFocusRef()?.current ??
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
export function useScrollLock() {
    useLayoutEffect(() => acquireScrollLock(), []);
}
export function useShowingTooltip(anchorRef, showing, dismiss) {
    const dismissRef = useRef(dismiss);
    dismissRef.current = dismiss;
    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        if (!showing || !anchor)
            return;
        return registerShowingTooltip({ anchor, dismiss: () => dismissRef.current() });
    }, [anchorRef, showing]);
}
export function useTimer() {
    const timerRef = useRef(undefined);
    if (!timerRef.current) {
        let cancel;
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
export function useTimeout(callback, ms, resetKey) {
    const callbackRef = useRef(callback);
    callbackRef.current = callback;
    useEffect(() => {
        if (ms === undefined)
            return;
        return schedule(() => callbackRef.current(), ms);
    }, [ms, resetKey]);
}
export function useMenuPosition(open, align, triggerRef, menuRef, compute) {
    const [position, setPosition] = useState(null);
    useLayoutEffect(() => {
        if (!open || !triggerRef.current || !menuRef.current)
            return;
        setPosition(compute(triggerRef.current.getBoundingClientRect(), menuRef.current.getBoundingClientRect(), align));
    }, [align, open, triggerRef, menuRef]);
    return [position, () => setPosition(null)];
}
export function useFocusMenuItem(menuRef, ready, edgeRef, pick) {
    useLayoutEffect(() => {
        if (!ready || !menuRef.current)
            return;
        const available = pick(menuRef.current);
        const target = edgeRef.current === "last" ? available[available.length - 1] : available[0];
        target?.focus();
    }, [ready, menuRef, edgeRef]);
}
