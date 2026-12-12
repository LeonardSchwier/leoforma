export type OverlayDismissReason =
  | "escape"
  | "backdrop"
  | "backbutton"
  | "close-button";

export interface OverlayStackEntry {
  id: string;
  isDismissible: () => boolean;
  dismiss: (reason: OverlayDismissReason) => void;
}

const stack: OverlayStackEntry[] = [];
let scrollLockCount = 0;
let originalBodyOverflow = "";
let pushListener: (() => void) | null = null;

export function onOverlayPush(listener: (() => void) | null): void {
  pushListener = listener;
}

export function pushOverlay(entry: OverlayStackEntry): () => void {
  stack.push(entry);
  pushListener?.();
  let removed = false;
  return () => {
    if (removed) return;
    removed = true;
    const index = stack.lastIndexOf(entry);
    if (index >= 0) stack.splice(index, 1);
  };
}

export function isTopmostOverlay(id: string): boolean {
  return stack.length > 0 && stack[stack.length - 1]!.id === id;
}

export function dismissTopOverlay(reason: OverlayDismissReason): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  if (top.isDismissible()) top.dismiss(reason);
  return true;
}

export function acquireScrollLock(): () => void {
  if (scrollLockCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.body.style.overflow = originalBodyOverflow;
    }
  };
}

export const FOCUSABLE_SELECTOR = [
  "button:not(:disabled)",
  'input:not(:disabled):not([type="hidden"])',
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "a[href]",
  '[tabindex]:not([tabindex="-1"])',
  "details > summary:first-of-type",
].join(",");

const HIDDEN_ANCESTOR_SELECTOR = '[hidden], [inert], [aria-hidden="true"]';

function insideClosedDetails(
  element: HTMLElement,
  container: HTMLElement,
): boolean {
  for (
    let node: HTMLElement | null = element;
    node && node !== container;
    node = node.parentElement
  ) {
    const parent: HTMLElement | null = node.parentElement;
    if (parent?.localName !== "details" || parent.hasAttribute("open")) continue;
    const summary: Element | undefined = Array.from(parent.children).find(
      (child: Element) => child.localName === "summary",
    );
    if (node !== summary) return true;
  }
  return false;
}

function isFocusableByCss(element: HTMLElement): boolean {
  if (typeof element.checkVisibility !== "function") return true;
  return element.checkVisibility({
    checkVisibilityCSS: true,
    visibilityProperty: true,
  });
}

export function focusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((element) => {
    if (element.tabIndex < 0) return false;
    const hidden = element.closest(HIDDEN_ANCESTOR_SELECTOR);
    if (hidden && hidden !== container && container.contains(hidden)) {
      return false;
    }
    if (insideClosedDetails(element, container)) return false;
    return isFocusableByCss(element);
  });
}

let overlayIdCounter = 0;

export function nextOverlayId(prefix: string): string {
  overlayIdCounter += 1;
  return `${prefix}-${overlayIdCounter}`;
}

export function resetOverlayStackForTests(): void {
  stack.length = 0;
  scrollLockCount = 0;
  originalBodyOverflow = "";
  document.body.style.overflow = "";
  pushListener = null;
}
