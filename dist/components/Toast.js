import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { useRef, useState } from "preact/hooks";
import { Button } from "./Button.js";
import { useTimeout } from "./hooks.js";
function Toast({ toast, onDismiss, dismissLabel, }) {
    const tone = toast.tone ?? "neutral";
    const dismissRef = useRef(onDismiss);
    dismissRef.current = onDismiss;
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const paused = hovered || focused;
    useTimeout(() => dismissRef.current(toast.id), paused ? undefined : toast.duration, toast.id);
    return (_jsxs("div", { class: `ds-toast ds-toast-${tone}`, role: tone === "danger" ? "alert" : "status", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), onFocusIn: () => setFocused(true), onFocusOut: (event) => {
            const next = event.relatedTarget;
            if (!next || !event.currentTarget.contains(next))
                setFocused(false);
        }, children: [_jsx("div", { class: "ds-toast-message", children: toast.message }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => onDismiss(toast.id), children: dismissLabel })] }));
}
export function ToastRegion({ toasts, onDismiss, label = "Notifications", dismissLabel = "Dismiss", }) {
    return (_jsx("div", { class: "ds-toast-region", role: "region", "aria-label": label, children: toasts.map((toast) => (_jsx(Toast, { toast: toast, onDismiss: onDismiss, dismissLabel: dismissLabel }, toast.id))) }));
}
