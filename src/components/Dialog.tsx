import type { ComponentChildren, JSX } from "preact";
import { useEffect, useLayoutEffect, useRef } from "preact/hooks";
import { cx } from "./cx";
import { isImeKeyPress } from "./keyboard";
import {
  acquireScrollLock,
  focusableElements,
  isTopmostOverlay,
  nextOverlayId,
  pushOverlay,
  type OverlayDismissReason,
} from "./overlayStack";
import { dismissShowingTooltipsWithin } from "./tooltipRegistry";

export type DialogRole = "dialog" | "alertdialog";
export type DialogSize = "sm" | "md" | "lg";
export type DialogDismissReason = OverlayDismissReason;

export interface DialogProps {
  title: string;
  description?: ComponentChildren;
  children?: ComponentChildren;
  actions?: ComponentChildren;
  role?: DialogRole;
  size?: DialogSize;
  className?: string;
  backdropClassName?: string;
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  restoreFocus?: boolean;
  initialFocusRef?: { current: HTMLElement | null };
  onDismiss: (reason: DialogDismissReason) => void;
}

function tabWrapTarget(
  surface: HTMLElement,
  stops: readonly HTMLElement[],
  active: HTMLElement | null,
  backwards: boolean,
): HTMLElement | null {
  const first = stops[0]!;
  const last = stops[stops.length - 1]!;
  if (!active || !surface.contains(active)) return backwards ? last : first;
  const index = stops.indexOf(active);
  if (index >= 0) {
    if (backwards) return index === 0 ? last : null;
    return index === stops.length - 1 ? first : null;
  }
  const direction = backwards
    ? Node.DOCUMENT_POSITION_PRECEDING
    : Node.DOCUMENT_POSITION_FOLLOWING;
  const hasNeighbour = stops.some(
    (stop) => active.compareDocumentPosition(stop) & direction,
  );
  if (hasNeighbour) return null;
  return backwards ? last : first;
}

export function Dialog({
  title,
  description,
  children,
  actions,
  role = "dialog",
  size = "md",
  className,
  backdropClassName,
  closeOnEscape = true,
  closeOnBackdrop = true,
  restoreFocus = true,
  initialFocusRef,
  onDismiss,
}: DialogProps): JSX.Element {
  const surfaceRef = useRef<HTMLElement>(null);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const closeOnEscapeRef = useRef(closeOnEscape);
  closeOnEscapeRef.current = closeOnEscape;
  const restoreFocusRef = useRef(restoreFocus);
  restoreFocusRef.current = restoreFocus;
  const initialFocusTargetRef = useRef(initialFocusRef);
  initialFocusTargetRef.current = initialFocusRef;
  const idRef = useRef<string | undefined>(undefined);
  if (!idRef.current) idRef.current = nextOverlayId("ds-dialog");
  const titleId = `${idRef.current}-title`;
  const descriptionId = description ? `${idRef.current}-description` : undefined;

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const instanceId = idRef.current!;
    const popOverlay = pushOverlay({
      id: instanceId,
      isDismissible: () => closeOnEscapeRef.current,
      dismiss: (reason) => dismissRef.current(reason),
    });
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const initial =
      initialFocusTargetRef.current?.current ??
      focusableElements(surface)[0] ??
      surface;
    initial.focus();

    function onDocumentKeyDown(event: KeyboardEvent) {
      if (!isTopmostOverlay(instanceId)) return;
      if (isImeKeyPress(event)) return;
      const current = surfaceRef.current;
      if (event.key === "Escape") {
        const menu = (event.target as Element | null)?.closest?.("[data-ds-menu]");
        if (menu && current?.contains(menu)) return;
        if (current && dismissShowingTooltipsWithin(current)) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (closeOnEscapeRef.current) dismissRef.current("escape");
        return;
      }
      if (event.key !== "Tab" || !current) return;

      const available = focusableElements(current);
      if (available.length === 0) {
        event.preventDefault();
        current.focus();
        return;
      }
      const target = tabWrapTarget(
        current,
        available,
        document.activeElement as HTMLElement | null,
        event.shiftKey,
      );
      if (target) {
        event.preventDefault();
        target.focus();
      }
    }

    document.addEventListener("keydown", onDocumentKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onDocumentKeyDown, true);
      popOverlay();
      if (restoreFocusRef.current && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => acquireScrollLock(), []);

  return (
    <div
      class={cx("ds-dialog-backdrop", backdropClassName)}
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (closeOnBackdrop) dismissRef.current("backdrop");
      }}
    >
      <section
        ref={surfaceRef}
        class={cx("ds-dialog", `ds-dialog-${size}`, className)}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
      >
        <header class="ds-dialog-header">
          <h2 id={titleId}>{title}</h2>
        </header>
        <div class="ds-dialog-content">
          {description && (
            <div id={descriptionId} class="ds-dialog-description">
              {description}
            </div>
          )}
          {children}
        </div>
        {actions && <footer class="ds-dialog-actions">{actions}</footer>}
      </section>
    </div>
  );
}
