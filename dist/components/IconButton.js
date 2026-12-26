import { jsx as _jsx } from "preact/jsx-runtime";
import { Spinner } from "./Spinner.js";
import { cx } from "./cx.js";
export function IconButton({ icon, label, size = "sm", active, loading = false, disabled = false, type = "button", className, class: classAttr, onClick, "aria-disabled": ariaDisabled, ...rest }) {
    const busy = loading && !disabled;
    return (_jsx("button", { ...rest, type: type, class: cx("ds-icon-btn", `ds-icon-btn-${size}`, active && "ds-icon-btn-active", className, classAttr), "aria-label": label, title: label, "aria-pressed": active, "aria-busy": loading || undefined, "aria-disabled": busy ? "true" : ariaDisabled, disabled: Boolean(disabled), onClick: (event) => {
            if (busy) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            onClick?.(event);
        }, children: loading ? _jsx(Spinner, { size: size === "md" ? 20 : 16 }) : icon }));
}
