import { jsx as _jsx } from "preact/jsx-runtime";
import { useRef } from "preact/hooks";
import { cx } from "./cx.js";
import { isPlainKeyPress } from "./keyboard.js";
import { nextRovingIndex, rovingTabStop } from "./rovingKeys.js";
export function SegmentedControl({ label, options, value, onChange, className, }) {
    const groupRef = useRef(null);
    const selectedIndex = options.findIndex((option) => option.value === value);
    const enabled = options.map((option) => !option.disabled);
    const tabStop = rovingTabStop(selectedIndex, enabled);
    function onKeyDown(event) {
        if (!isPlainKeyPress(event))
            return;
        const next = nextRovingIndex(event.key, tabStop, enabled);
        if (next === null)
            return;
        event.preventDefault();
        onChange(options[next].value);
        const radios = groupRef.current?.querySelectorAll('[role="radio"]');
        radios?.[next]?.focus();
    }
    return (_jsx("div", { ref: groupRef, class: cx("ds-segmented", className), role: "radiogroup", "aria-label": label, onKeyDown: onKeyDown, children: options.map((option, index) => (_jsx("button", { type: "button", role: "radio", class: "ds-segmented-option", "aria-checked": option.value === value, tabIndex: index === tabStop ? 0 : -1, disabled: option.disabled, onClick: () => onChange(option.value), children: option.label }, option.value))) }));
}
