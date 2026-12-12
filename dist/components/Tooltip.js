import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { cloneElement, isValidElement } from "preact";
import { useRef, useState } from "preact/hooks";
import { isImeKeyPress } from "./keyboard.js";
import { useGlobalListener, useShowingTooltip, useTimer } from "./hooks.js";
let tooltipCounter = 0;
const HOVER_GRACE_MS = 150;
export function Tooltip({ content, placement = "top", delay = 400, disabled = false, children, }) {
    const [open, setOpen] = useState(false);
    const timer = useTimer();
    const idRef = useRef(undefined);
    if (!idRef.current) {
        tooltipCounter += 1;
        idRef.current = `ds-tooltip-${tooltipCounter}`;
    }
    const id = idRef.current;
    const active = !disabled && content !== "";
    const openRef = useRef(open);
    openRef.current = open;
    const triggerRef = useRef(null);
    const anchorRef = useRef(null);
    const focusOpenedRef = useRef(false);
    const clearTimer = timer.clear;
    function heldOpenByKeyboardFocus() {
        const trigger = triggerRef.current;
        if (!focusOpenedRef.current || !trigger)
            return false;
        try {
            return trigger.matches(":focus-visible");
        }
        catch {
            return false;
        }
    }
    function leaveHover() {
        clearTimer();
        if (!openRef.current)
            return;
        if (heldOpenByKeyboardFocus())
            return;
        timer.start(() => {
            focusOpenedRef.current = false;
            setOpen(false);
        }, HOVER_GRACE_MS);
    }
    useGlobalListener("document", "keydown", (event) => {
        if (event.key === "Escape" && !isImeKeyPress(event) && openRef.current) {
            clearTimer();
            focusOpenedRef.current = false;
            setOpen(false);
        }
    });
    const showing = open && active;
    useShowingTooltip(anchorRef, showing, () => {
        clearTimer();
        focusOpenedRef.current = false;
        setOpen(false);
    });
    if (!isValidElement(children)) {
        return children;
    }
    const childProps = children.props;
    const trigger = cloneElement(children, {
        "aria-describedby": showing
            ? [childProps["aria-describedby"], id].filter(Boolean).join(" ")
            : childProps["aria-describedby"],
        onMouseEnter: (event) => {
            childProps.onMouseEnter?.(event);
            if (!active)
                return;
            triggerRef.current = event.currentTarget;
            clearTimer();
            if (openRef.current)
                return;
            timer.start(() => {
                setOpen(true);
            }, delay);
        },
        onMouseLeave: (event) => {
            childProps.onMouseLeave?.(event);
            leaveHover();
        },
        onFocus: (event) => {
            childProps.onFocus?.(event);
            if (!active)
                return;
            triggerRef.current = event.currentTarget;
            focusOpenedRef.current = true;
            clearTimer();
            setOpen(true);
        },
        onBlur: (event) => {
            childProps.onBlur?.(event);
            clearTimer();
            focusOpenedRef.current = false;
            setOpen(false);
        },
    });
    return (_jsxs("span", { ref: anchorRef, class: "ds-tooltip-anchor", children: [trigger, showing && (_jsx("span", { role: "tooltip", id: id, class: `ds-tooltip ds-tooltip-${placement}`, onMouseEnter: clearTimer, onMouseLeave: leaveHover, children: content }))] }));
}
