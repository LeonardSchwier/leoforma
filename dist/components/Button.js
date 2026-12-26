import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { Spinner } from "./Spinner.js";
import { cx } from "./cx.js";
export function Button({ variant = "secondary", size = "md", loading = false, disabled = false, type = "button", className, class: classAttr, onClick, "aria-disabled": ariaDisabled, children, ...rest }) {
    const busy = loading && !disabled;
    return (_jsxs("button", { ...rest, type: type, class: cx("ds-btn", `ds-btn-${variant}`, `ds-btn-${size}`, className, classAttr), disabled: Boolean(disabled), "aria-disabled": busy ? "true" : ariaDisabled, "aria-busy": loading || undefined, onClick: (event) => {
            if (busy) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            onClick?.(event);
        }, children: [loading && (_jsx("span", { class: "ds-btn-spinner", children: _jsx(Spinner, { size: 16 }) })), children] }));
}
