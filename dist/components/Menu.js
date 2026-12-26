import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { useRef, useState } from "preact/hooks";
import { cx } from "./cx.js";
import { useFocusMenuItem, useGlobalListener, useMenuPosition, } from "./hooks.js";
import { isPlainKeyPress, isTypingKeyPress } from "./keyboard.js";
import { findTypeaheadMatch, TYPEAHEAD_RESET_MS } from "./typeahead.js";
const VIEWPORT_GUTTER = 8;
const TRIGGER_GAP = 4;
let menuCounter = 0;
function enabledItems(menu) {
    return Array.from(menu.querySelectorAll('[role="menuitem"]:not(:disabled)'));
}
function computePosition(triggerRect, menuRect, align) {
    const maxHeight = Math.max(0, window.innerHeight - VIEWPORT_GUTTER * 2);
    const fittedHeight = Math.min(menuRect.height, maxHeight);
    const rawLeft = align === "end" ? triggerRect.right - menuRect.width : triggerRect.left;
    const left = Math.min(Math.max(VIEWPORT_GUTTER, rawLeft), Math.max(VIEWPORT_GUTTER, window.innerWidth - VIEWPORT_GUTTER - menuRect.width));
    const belowTop = triggerRect.bottom + TRIGGER_GAP;
    const aboveTop = triggerRect.top - TRIGGER_GAP - fittedHeight;
    const roomBelow = window.innerHeight - VIEWPORT_GUTTER - belowTop;
    const roomAbove = triggerRect.top - VIEWPORT_GUTTER - TRIGGER_GAP;
    const preferredTop = roomBelow < fittedHeight && roomAbove > roomBelow ? aboveTop : belowTop;
    const top = Math.min(Math.max(VIEWPORT_GUTTER, preferredTop), Math.max(VIEWPORT_GUTTER, window.innerHeight - VIEWPORT_GUTTER - fittedHeight));
    return { left, top, maxHeight };
}
export function Menu({ label, trigger, items, align = "end", disabled = false, title, className, triggerClassName, }) {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const [position, clearPosition] = useMenuPosition(open, align, triggerRef, menuRef, computePosition);
    const focusEdgeRef = useRef("first");
    const typeaheadRef = useRef({ buffer: "", at: 0 });
    const swallowSpaceUpRef = useRef(false);
    const idRef = useRef(undefined);
    if (!idRef.current) {
        menuCounter += 1;
        idRef.current = `ds-menu-${menuCounter}`;
    }
    function resetTypeahead() {
        typeaheadRef.current = { buffer: "", at: 0 };
        swallowSpaceUpRef.current = false;
    }
    function close(restoreFocus) {
        resetTypeahead();
        setOpen(false);
        clearPosition();
        if (restoreFocus)
            triggerRef.current?.focus();
    }
    function show(edge = "first") {
        if (disabled || items.length === 0)
            return;
        focusEdgeRef.current = edge;
        resetTypeahead();
        setOpen(true);
    }
    const positioned = position !== null;
    useFocusMenuItem(menuRef, open && positioned, focusEdgeRef, enabledItems);
    const unavailable = disabled || items.length === 0;
    if (open && unavailable)
        close(false);
    useGlobalListener("document", "pointerdown", (event) => {
        const target = event.target;
        if (target &&
            !triggerRef.current?.contains(target) &&
            !menuRef.current?.contains(target)) {
            close(false);
        }
    }, { enabled: open });
    useGlobalListener("window", "blur", () => close(false), { enabled: open });
    function typeAhead(event, menu) {
        const isSpace = event.key === " ";
        if (isSpace && event.repeat && swallowSpaceUpRef.current) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        const now = Date.now();
        const typed = typeaheadRef.current;
        const elapsed = now - typed.at;
        const searching = typed.buffer !== "" && elapsed >= 0 && elapsed < TYPEAHEAD_RESET_MS;
        if (isSpace && !searching) {
            swallowSpaceUpRef.current = false;
            return;
        }
        const buffer = (searching ? typed.buffer : "") + event.key;
        const rendered = Array.from(menu.querySelectorAll('[role="menuitem"]'));
        const available = rendered.filter((button) => !button.disabled);
        const labels = available.map((button) => items[rendered.indexOf(button)]?.label ?? button.textContent ?? "");
        const match = findTypeaheadMatch(labels, buffer, available.indexOf(document.activeElement));
        if (isSpace && match < 0) {
            swallowSpaceUpRef.current = false;
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (isSpace)
            swallowSpaceUpRef.current = true;
        typeaheadRef.current = { buffer, at: now };
        if (match >= 0)
            available[match]?.focus();
    }
    function onMenuKeyUp(event) {
        if (event.key === " " && swallowSpaceUpRef.current) {
            swallowSpaceUpRef.current = false;
            event.preventDefault();
        }
    }
    function onMenuKeyDown(event) {
        const menu = menuRef.current;
        if (!menu)
            return;
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close(true);
            return;
        }
        if (event.key === "Tab") {
            close(false);
            return;
        }
        if (isTypingKeyPress(event)) {
            typeAhead(event, menu);
            return;
        }
        if (!isPlainKeyPress(event))
            return;
        const available = enabledItems(menu);
        if (available.length === 0)
            return;
        const current = available.indexOf(document.activeElement);
        let next = null;
        if (event.key === "ArrowDown") {
            next = current < 0 ? 0 : (current + 1) % available.length;
        }
        else if (event.key === "ArrowUp") {
            next =
                current < 0
                    ? available.length - 1
                    : (current - 1 + available.length) % available.length;
        }
        else if (event.key === "Home") {
            next = 0;
        }
        else if (event.key === "End") {
            next = available.length - 1;
        }
        if (next !== null) {
            event.preventDefault();
            available[next]?.focus();
        }
    }
    return (_jsxs("span", { class: cx("ds-menu-anchor", className), children: [_jsx("button", { ref: triggerRef, type: "button", class: triggerClassName, "aria-label": label, "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": open ? idRef.current : undefined, title: title, disabled: disabled || items.length === 0, onClick: (event) => {
                    event.stopPropagation();
                    if (open)
                        close(true);
                    else
                        show();
                }, onKeyDown: (event) => {
                    if (!open &&
                        isPlainKeyPress(event) &&
                        (event.key === "ArrowDown" || event.key === "ArrowUp")) {
                        event.preventDefault();
                        show(event.key === "ArrowUp" ? "last" : "first");
                    }
                }, children: trigger }), open && (_jsx("div", { ref: menuRef, id: idRef.current, class: "ds-menu", "data-ds-menu": "", role: "menu", "aria-label": label, style: position
                    ? {
                        left: `${position.left}px`,
                        top: `${position.top}px`,
                        maxHeight: `${position.maxHeight}px`,
                        visibility: "visible",
                    }
                    : { visibility: "hidden" }, onKeyDown: onMenuKeyDown, onKeyUp: onMenuKeyUp, children: items.map((item) => {
                    const reasonId = item.disabledReason
                        ? `${idRef.current}-${item.id}-reason`
                        : undefined;
                    return (_jsxs("button", { type: "button", role: "menuitem", class: cx("ds-menu-item", item.variant === "danger" && "ds-menu-item-danger"), disabled: item.disabled, "aria-describedby": reasonId, tabIndex: -1, onClick: () => {
                            if (item.disabled)
                                return;
                            close(true);
                            item.onSelect();
                        }, children: [item.icon, _jsxs("span", { class: "ds-menu-item-content", children: [_jsx("span", { children: item.label }), item.disabledReason && (_jsx("span", { id: reasonId, class: "ds-menu-item-reason", children: item.disabledReason }))] })] }, item.id));
                }) }))] }));
}
