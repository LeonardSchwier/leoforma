import type { ComponentChildren, JSX, TargetedKeyboardEvent } from "preact";
import { useRef, useState } from "preact/hooks";
import { cx } from "./cx";
import {
  useFocusMenuItem,
  useGlobalListener,
  useMenuPosition,
  type MenuPosition,
} from "./hooks";
import { isPlainKeyPress, isTypingKeyPress } from "./keyboard";
import { findTypeaheadMatch, TYPEAHEAD_RESET_MS } from "./typeahead";

export type MenuAlign = "start" | "end";
export type MenuItemVariant = "default" | "danger";

export interface MenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  icon?: ComponentChildren;
  disabled?: boolean;
  disabledReason?: string;
  variant?: MenuItemVariant;
}

export interface MenuProps {
  label: string;
  trigger: ComponentChildren;
  items: readonly MenuItem[];
  align?: MenuAlign;
  disabled?: boolean;
  title?: string;
  className?: string;
  triggerClassName?: string;
}

const VIEWPORT_GUTTER = 8;
const TRIGGER_GAP = 4;
let menuCounter = 0;

function enabledItems(menu: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'),
  );
}

function computePosition(
  triggerRect: DOMRect,
  menuRect: DOMRect,
  align: MenuAlign,
): MenuPosition {
  const maxHeight = Math.max(0, window.innerHeight - VIEWPORT_GUTTER * 2);
  const fittedHeight = Math.min(menuRect.height, maxHeight);

  const rawLeft =
    align === "end" ? triggerRect.right - menuRect.width : triggerRect.left;
  const left = Math.min(
    Math.max(VIEWPORT_GUTTER, rawLeft),
    Math.max(VIEWPORT_GUTTER, window.innerWidth - VIEWPORT_GUTTER - menuRect.width),
  );

  const belowTop = triggerRect.bottom + TRIGGER_GAP;
  const aboveTop = triggerRect.top - TRIGGER_GAP - fittedHeight;
  const roomBelow = window.innerHeight - VIEWPORT_GUTTER - belowTop;
  const roomAbove = triggerRect.top - VIEWPORT_GUTTER - TRIGGER_GAP;
  const preferredTop =
    roomBelow < fittedHeight && roomAbove > roomBelow ? aboveTop : belowTop;
  const top = Math.min(
    Math.max(VIEWPORT_GUTTER, preferredTop),
    Math.max(VIEWPORT_GUTTER, window.innerHeight - VIEWPORT_GUTTER - fittedHeight),
  );

  return { left, top, maxHeight };
}

export function Menu({
  label,
  trigger,
  items,
  align = "end",
  disabled = false,
  title,
  className,
  triggerClassName,
}: MenuProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, clearPosition] = useMenuPosition(
    open,
    align,
    triggerRef,
    menuRef,
    computePosition,
  );
  const focusEdgeRef = useRef<"first" | "last">("first");
  const typeaheadRef = useRef({ buffer: "", at: 0 });
  const swallowSpaceUpRef = useRef(false);
  const idRef = useRef<string | undefined>(undefined);
  if (!idRef.current) {
    menuCounter += 1;
    idRef.current = `ds-menu-${menuCounter}`;
  }

  function resetTypeahead() {
    typeaheadRef.current = { buffer: "", at: 0 };
    swallowSpaceUpRef.current = false;
  }

  function close(restoreFocus: boolean) {
    resetTypeahead();
    setOpen(false);
    clearPosition();
    if (restoreFocus) triggerRef.current?.focus();
  }

  function show(edge: "first" | "last" = "first") {
    if (disabled || items.length === 0) return;
    focusEdgeRef.current = edge;
    resetTypeahead();
    setOpen(true);
  }

  const positioned = position !== null;
  useFocusMenuItem(menuRef, open && positioned, focusEdgeRef, enabledItems);

  const unavailable = disabled || items.length === 0;
  if (open && unavailable) close(false);

  useGlobalListener("document", "pointerdown", (event) => {
    const target = event.target as Node | null;
    if (
      target &&
      !triggerRef.current?.contains(target) &&
      !menuRef.current?.contains(target)
    ) {
      close(false);
    }
  }, { enabled: open });
  useGlobalListener("window", "blur", () => close(false), { enabled: open });

  function typeAhead(
    event: TargetedKeyboardEvent<HTMLDivElement>,
    menu: HTMLElement,
  ) {
    const isSpace = event.key === " ";
    if (isSpace && event.repeat && swallowSpaceUpRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const now = Date.now();
    const typed = typeaheadRef.current;
    const elapsed = now - typed.at;
    const searching = typed.buffer !== "" && elapsed >= 0 && elapsed < TYPEAHEAD_RESET_MS;
    if (isSpace && !searching) {
      swallowSpaceUpRef.current = false;
      return;
    }
    const buffer = (searching ? typed.buffer : "") + event.key;
    const rendered = Array.from(
      menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    );
    const available = rendered.filter((button) => !button.disabled);
    const labels = available.map(
      (button) => items[rendered.indexOf(button)]?.label ?? button.textContent ?? "",
    );
    const match = findTypeaheadMatch(
      labels,
      buffer,
      available.indexOf(document.activeElement as HTMLButtonElement),
    );
    if (isSpace && match < 0) {
      swallowSpaceUpRef.current = false;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (isSpace) swallowSpaceUpRef.current = true;
    typeaheadRef.current = { buffer, at: now };
    if (match >= 0) available[match]?.focus();
  }

  function onMenuKeyUp(event: TargetedKeyboardEvent<HTMLDivElement>) {
    if (event.key === " " && swallowSpaceUpRef.current) {
      swallowSpaceUpRef.current = false;
      event.preventDefault();
    }
  }

  function onMenuKeyDown(event: TargetedKeyboardEvent<HTMLDivElement>) {
    const menu = menuRef.current;
    if (!menu) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key === "Tab") {
      close(false);
      return;
    }
    if (isTypingKeyPress(event)) {
      typeAhead(event, menu);
      return;
    }
    if (!isPlainKeyPress(event)) return;
    const available = enabledItems(menu);
    if (available.length === 0) return;
    const current = available.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    let next: number | null = null;
    if (event.key === "ArrowDown") {
      next = current < 0 ? 0 : (current + 1) % available.length;
    } else if (event.key === "ArrowUp") {
      next =
        current < 0
          ? available.length - 1
          : (current - 1 + available.length) % available.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = available.length - 1;
    }
    if (next !== null) {
      event.preventDefault();
      available[next]?.focus();
    }
  }

  return (
    <span class={cx("ds-menu-anchor", className)}>
      <button
        ref={triggerRef}
        type="button"
        class={triggerClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? idRef.current : undefined}
        title={title}
        disabled={disabled || items.length === 0}
        onClick={(event) => {
          event.stopPropagation();
          if (open) close(true);
          else show();
        }}
        onKeyDown={(event) => {
          if (
            !open &&
            isPlainKeyPress(event) &&
            (event.key === "ArrowDown" || event.key === "ArrowUp")
          ) {
            event.preventDefault();
            show(event.key === "ArrowUp" ? "last" : "first");
          }
        }}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={menuRef}
          id={idRef.current}
          class="ds-menu"
          data-ds-menu=""
          role="menu"
          aria-label={label}
          style={
            position
              ? {
                  left: `${position.left}px`,
                  top: `${position.top}px`,
                  maxHeight: `${position.maxHeight}px`,
                  visibility: "visible",
                }
              : { visibility: "hidden" }
          }
          onKeyDown={onMenuKeyDown}
          onKeyUp={onMenuKeyUp}
        >
          {items.map((item) => {
            const reasonId = item.disabledReason
              ? `${idRef.current}-${item.id}-reason`
              : undefined;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                class={cx(
                  "ds-menu-item",
                  item.variant === "danger" && "ds-menu-item-danger",
                )}
                disabled={item.disabled}
                aria-describedby={reasonId}
                tabIndex={-1}
                onClick={() => {
                  if (item.disabled) return;
                  close(true);
                  item.onSelect();
                }}
              >
                {item.icon}
                <span class="ds-menu-item-content">
                  <span>{item.label}</span>
                  {item.disabledReason && (
                    <span id={reasonId} class="ds-menu-item-reason">
                      {item.disabledReason}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </span>
  );
}
