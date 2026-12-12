const showing = new Set();
export function registerShowingTooltip(entry) {
    showing.add(entry);
    return () => {
        showing.delete(entry);
    };
}
export function dismissShowingTooltipsWithin(container) {
    const inside = [...showing].filter((entry) => container.contains(entry.anchor));
    for (const entry of inside)
        entry.dismiss();
    return inside.length > 0;
}
