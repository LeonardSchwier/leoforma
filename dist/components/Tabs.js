import { jsx as _jsx, jsxs as _jsxs } from "preact/jsx-runtime";
import { useRef } from "preact/hooks";
import { cx } from "./cx.js";
import { isPlainKeyPress } from "./keyboard.js";
import { nextRovingIndex, rovingTabStop } from "./rovingKeys.js";
let tabsCounter = 0;
export function Tabs({ label, items, value, onChange, className }) {
    const idRef = useRef(undefined);
    if (!idRef.current) {
        tabsCounter += 1;
        idRef.current = `ds-tabs-${tabsCounter}`;
    }
    const baseId = idRef.current;
    const listRef = useRef(null);
    const selectedIndex = Math.max(0, items.findIndex((item) => item.id === value));
    const selected = items[selectedIndex];
    const enabled = items.map((item) => !item.disabled);
    const tabStop = rovingTabStop(selectedIndex, enabled);
    function onKeyDown(event) {
        if (!isPlainKeyPress(event))
            return;
        const next = nextRovingIndex(event.key, tabStop, enabled);
        if (next === null)
            return;
        event.preventDefault();
        onChange(items[next].id);
        const tabs = listRef.current?.querySelectorAll('[role="tab"]');
        tabs?.[next]?.focus();
    }
    return (_jsxs("div", { class: className, children: [_jsx("div", { ref: listRef, class: "ds-tablist", role: "tablist", "aria-label": label, onKeyDown: onKeyDown, children: items.map((item, index) => (_jsx("button", { type: "button", role: "tab", id: `${baseId}-tab-${item.id}`, class: "ds-tab", "aria-selected": index === selectedIndex, "aria-controls": index === selectedIndex ? `${baseId}-panel-${item.id}` : undefined, tabIndex: index === tabStop ? 0 : -1, disabled: item.disabled, onClick: () => onChange(item.id), children: item.label }, item.id))) }), selected && (_jsx("div", { id: `${baseId}-panel-${selected.id}`, class: cx("ds-tabpanel"), role: "tabpanel", "aria-labelledby": `${baseId}-tab-${selected.id}`, tabIndex: 0, children: selected.panel }))] }));
}
