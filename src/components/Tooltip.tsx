import { cloneElement, isValidElement } from "preact";
import type { JSX, VNode } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { isImeKeyPress } from "./keyboard";
import { schedule } from "./scheduler";
import { registerShowingTooltip } from "./tooltipRegistry";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

type TriggerProps = JSX.HTMLAttributes<HTMLElement> & {
  "aria-describedby"?: string;
};

export interface TooltipProps {
  content: string;
  placement?: TooltipPlacement;
  delay?: number;
  disabled?: boolean;
  children: VNode<TriggerProps>;
}

let tooltipCounter = 0;

const HOVER_GRACE_MS = 150;

export function Tooltip({
  content,
  placement = "top",
  delay = 400,
  disabled = false,
  children,
}: TooltipProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<(() => void) | undefined>(undefined);
  const idRef = useRef<string | undefined>(undefined);
  if (!idRef.current) {
    tooltipCounter += 1;
    idRef.current = `ds-tooltip-${tooltipCounter}`;
  }
  const id = idRef.current;
  const active = !disabled && content !== "";
  const openRef = useRef(open);
  openRef.current = open;
  const triggerRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const focusOpenedRef = useRef(false);

  function clearTimer() {
    if (timerRef.current !== undefined) {
      timerRef.current();
      timerRef.current = undefined;
    }
  }

  function heldOpenByKeyboardFocus(): boolean {
    const trigger = triggerRef.current;
    if (!focusOpenedRef.current || !trigger) return false;
    try {
      return trigger.matches(":focus-visible");
    } catch {
      return false;
    }
  }

  function leaveHover() {
    clearTimer();
    if (!openRef.current) return;
    if (heldOpenByKeyboardFocus()) return;
    timerRef.current = schedule(() => {
      timerRef.current = undefined;
      focusOpenedRef.current = false;
      setOpen(false);
    }, HOVER_GRACE_MS);
  }

  useEffect(() => clearTimer, []);

  useEffect(() => {
    function onDocumentKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isImeKeyPress(event) && openRef.current) {
        clearTimer();
        focusOpenedRef.current = false;
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, []);

  const showing = open && active;
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!showing || !anchor) return;
    return registerShowingTooltip({
      anchor,
      dismiss: () => {
        clearTimer();
        focusOpenedRef.current = false;
        setOpen(false);
      },
    });
  }, [showing]);

  if (!isValidElement(children)) {
    return children as unknown as JSX.Element;
  }

  const childProps = children.props;
  const trigger = cloneElement(children, {
    "aria-describedby": showing
      ? [childProps["aria-describedby"], id].filter(Boolean).join(" ")
      : childProps["aria-describedby"],
    onMouseEnter: (event: JSX.TargetedMouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(event);
      if (!active) return;
      triggerRef.current = event.currentTarget;
      clearTimer();
      if (openRef.current) return;
      timerRef.current = schedule(() => {
        timerRef.current = undefined;
        setOpen(true);
      }, delay);
    },
    onMouseLeave: (event: JSX.TargetedMouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(event);
      leaveHover();
    },
    onFocus: (event: JSX.TargetedFocusEvent<HTMLElement>) => {
      childProps.onFocus?.(event);
      if (!active) return;
      triggerRef.current = event.currentTarget;
      focusOpenedRef.current = true;
      clearTimer();
      setOpen(true);
    },
    onBlur: (event: JSX.TargetedFocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      clearTimer();
      focusOpenedRef.current = false;
      setOpen(false);
    },
  } as Partial<TriggerProps>);

  return (
    <span ref={anchorRef} class="ds-tooltip-anchor">
      {trigger}
      {showing && (
        <span
          role="tooltip"
          id={id}
          class={`ds-tooltip ds-tooltip-${placement}`}
          onMouseEnter={clearTimer}
          onMouseLeave={leaveHover}
        >
          {content}
        </span>
      )}
    </span>
  );
}
