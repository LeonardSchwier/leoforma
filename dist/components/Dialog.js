import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { useRef } from "preact/hooks";
import { cx } from "./cx.js";
import { useGlobalListener, useOverlayEntry, useScrollLock } from "./hooks.js";
import { isImeKeyPress } from "./keyboard.js";
import { focusableElements, isTopmostOverlay, nextOverlayId, } from "./overlayStack.js";
import { dismissShowingTooltipsWithin } from "./tooltipRegistry.js";
function tabWrapTarget(surface, stops, active, backwards) {
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (!active || !surface.contains(active))
        return backwards ? last : first;
    const index = stops.indexOf(active);
    if (index >= 0) {
        if (backwards)
            return index === 0 ? last : null;
        return index === stops.length - 1 ? first : null;
    }
    const direction = backwards
        ? Node.DOCUMENT_POSITION_PRECEDING
        : Node.DOCUMENT_POSITION_FOLLOWING;
    const hasNeighbour = stops.some((stop) => active.compareDocumentPosition(stop) & direction);
    if (hasNeighbour)
        return null;
    return backwards ? last : first;
}
export function Dialog({ title, description, children, actions, role = "dialog", size = "md", className, backdropClassName, closeOnEscape = true, closeOnBackdrop = true, restoreFocus = true, initialFocusRef, onDismiss, }) {
    const surfaceRef = useRef(null);
    const dismissRef = useRef(onDismiss);
    dismissRef.current = onDismiss;
    const closeOnEscapeRef = useRef(closeOnEscape);
    closeOnEscapeRef.current = closeOnEscape;
    const restoreFocusRef = useRef(restoreFocus);
    restoreFocusRef.current = restoreFocus;
    const initialFocusTargetRef = useRef(initialFocusRef);
    initialFocusTargetRef.current = initialFocusRef;
    const idRef = useRef(undefined);
    if (!idRef.current)
        idRef.current = nextOverlayId("ds-dialog");
    const titleId = `${idRef.current}-title`;
    const descriptionId = description ? `${idRef.current}-description` : undefined;
    const instanceId = idRef.current;
    useOverlayEntry(surfaceRef, {
        id: instanceId,
        isDismissible: () => closeOnEscapeRef.current,
        dismiss: (reason) => dismissRef.current(reason),
        initialFocusRef: () => initialFocusTargetRef.current,
        restoreFocus: () => restoreFocusRef.current,
    });
    useGlobalListener("document", "keydown", (event) => {
        if (!isTopmostOverlay(instanceId))
            return;
        if (isImeKeyPress(event))
            return;
        const current = surfaceRef.current;
        if (event.key === "Escape") {
            const menu = event.target?.closest?.("[data-ds-menu]");
            if (menu && current?.contains(menu))
                return;
            if (current && dismissShowingTooltipsWithin(current)) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            if (closeOnEscapeRef.current)
                dismissRef.current("escape");
            return;
        }
        if (event.key !== "Tab" || !current)
            return;
        const available = focusableElements(current);
        if (available.length === 0) {
            event.preventDefault();
            current.focus();
            return;
        }
        const target = tabWrapTarget(current, available, document.activeElement, event.shiftKey);
        if (target) {
            event.preventDefault();
            target.focus();
        }
    }, { capture: true });
    useScrollLock();
    return (_jsx("div", { class: cx("ds-dialog-backdrop", backdropClassName), onMouseDown: (event) => {
            if (event.target !== event.currentTarget)
                return;
            if (closeOnBackdrop)
                dismissRef.current("backdrop");
        }, children: _jsxs("section", { ref: surfaceRef, class: cx("ds-dialog", `ds-dialog-${size}`, className), role: role, "aria-modal": "true", "aria-labelledby": titleId, "aria-describedby": descriptionId, tabIndex: -1, children: [_jsx("header", { class: "ds-dialog-header", children: _jsx("h2", { id: titleId, children: title }) }), _jsxs("div", { class: "ds-dialog-content", children: [description && (_jsx("div", { id: descriptionId, class: "ds-dialog-description", children: description })), children] }), actions && _jsx("footer", { class: "ds-dialog-actions", children: actions })] }) }));
}
