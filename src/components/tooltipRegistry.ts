export interface ShowingTooltip {
  anchor: HTMLElement;
  dismiss: () => void;
}

const showing = new Set<ShowingTooltip>();

export function registerShowingTooltip(entry: ShowingTooltip): () => void {
  showing.add(entry);
  return () => {
    showing.delete(entry);
  };
}

export function dismissShowingTooltipsWithin(container: HTMLElement): boolean {
  const inside = [...showing].filter((entry) => container.contains(entry.anchor));
  for (const entry of inside) entry.dismiss();
  return inside.length > 0;
}
