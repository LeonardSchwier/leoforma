export const TYPEAHEAD_RESET_MS = 500;

function fold(text: string): string {
  return text.normalize("NFC").toLowerCase();
}

export function findTypeaheadMatch(
  labels: readonly string[],
  buffer: string,
  currentIndex: number,
): number {
  const count = labels.length;
  if (count === 0 || buffer === "") return -1;
  const characters = Array.from(buffer.normalize("NFC"), fold);
  const first = characters[0] ?? "";
  const cycling =
    characters.length === 1 ||
    (first.trim() !== "" && characters.every((character) => character === first));
  const query = cycling ? first : characters.join("");
  const start = cycling ? currentIndex + 1 : Math.max(currentIndex, 0);
  for (let step = 0; step < count; step += 1) {
    const index = (((start + step) % count) + count) % count;
    if (fold((labels[index] ?? "").trimStart()).startsWith(query)) return index;
  }
  return -1;
}
