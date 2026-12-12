import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { useRef } from "preact/hooks";
import { cx } from "./cx.js";
let fieldCounter = 0;
function useFieldId(explicit) {
    const ref = useRef(undefined);
    if (!ref.current) {
        fieldCounter += 1;
        ref.current = `ds-field-${fieldCounter}`;
    }
    return explicit ?? ref.current;
}
function fieldIds(id, { hint, error }, extra) {
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const describedBy = cx(typeof extra === "string" && extra, hint ? hintId : undefined, error ? errorId : undefined);
    return { id, describedBy: describedBy || undefined, hintId, errorId };
}
function Field({ label, hint, error, ids, children, }) {
    return (_jsxs("div", { class: "ds-field", children: [_jsx("label", { class: "ds-field-label", for: ids.id, children: label }), children, hint && (_jsx("span", { id: ids.hintId, class: "ds-field-hint", children: hint })), error && (_jsx("span", { id: ids.errorId, class: "ds-field-error", children: error }))] }));
}
export function Input({ label, hint, error, id, className, class: classAttr, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }) {
    const resolved = useFieldId(id);
    const ids = fieldIds(resolved, { hint, error }, describedBy);
    return (_jsx(Field, { label: label, hint: hint, error: error, ids: ids, children: _jsx("input", { ...rest, id: ids.id, class: cx("ds-input", className, classAttr), "aria-describedby": ids.describedBy, "aria-invalid": error ? true : ariaInvalid }) }));
}
export function Textarea({ label, hint, error, id, className, class: classAttr, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }) {
    const resolved = useFieldId(id);
    const ids = fieldIds(resolved, { hint, error }, describedBy);
    return (_jsx(Field, { label: label, hint: hint, error: error, ids: ids, children: _jsx("textarea", { ...rest, id: ids.id, class: cx("ds-textarea", className, classAttr), "aria-describedby": ids.describedBy, "aria-invalid": error ? true : ariaInvalid }) }));
}
export function Select({ label, hint, error, id, className, class: classAttr, options, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }) {
    const resolved = useFieldId(id);
    const ids = fieldIds(resolved, { hint, error }, describedBy);
    return (_jsx(Field, { label: label, hint: hint, error: error, ids: ids, children: _jsx("select", { ...rest, id: ids.id, class: cx("ds-select", className, classAttr), "aria-describedby": ids.describedBy, "aria-invalid": error ? true : ariaInvalid, children: options.map((option) => (_jsx("option", { value: option.value, disabled: option.disabled, children: option.label }, option.value))) }) }));
}
export function Checkbox({ label, className, class: classAttr, ...rest }) {
    return (_jsxs("label", { class: cx("ds-check", className, classAttr), children: [_jsx("input", { ...rest, type: "checkbox", class: "ds-checkbox-input" }), _jsx("span", { children: label })] }));
}
export function Switch({ label, className, class: classAttr, ...rest }) {
    return (_jsxs("label", { class: cx("ds-check", className, classAttr), children: [_jsx("input", { ...rest, type: "checkbox", role: "switch", class: "ds-switch-input" }), _jsx("span", { children: label })] }));
}
