export function nextRovingIndex(key, current, enabled) {
    const count = enabled.length;
    const firstEnabled = enabled.indexOf(true);
    if (firstEnabled < 0)
        return null;
    if (key === "Home")
        return firstEnabled;
    if (key === "End")
        return enabled.lastIndexOf(true);
    let step;
    if (key === "ArrowRight" || key === "ArrowDown")
        step = 1;
    else if (key === "ArrowLeft" || key === "ArrowUp")
        step = -1;
    else
        return null;
    for (let i = 1; i <= count; i += 1) {
        const candidate = (current + step * i + count * i) % count;
        if (enabled[candidate])
            return candidate;
    }
    return null;
}
export function rovingTabStop(selected, enabled) {
    if (selected >= 0 && enabled[selected])
        return selected;
    const firstEnabled = enabled.indexOf(true);
    return firstEnabled >= 0 ? firstEnabled : Math.max(0, selected);
}
