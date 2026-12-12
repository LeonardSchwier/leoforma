import type { ComponentChildren, JSX } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Button } from "./Button";

export type ToastTone = "neutral" | "success" | "warning" | "danger";

export interface ToastItem {
  id: string;
  message: ComponentChildren;
  tone?: ToastTone;
  duration?: number;
}

export interface ToastRegionProps {
  toasts: readonly ToastItem[];
  onDismiss: (id: string) => void;
  label?: string;
  dismissLabel?: string;
}

function Toast({
  toast,
  onDismiss,
  dismissLabel,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  dismissLabel: string;
}): JSX.Element {
  const tone = toast.tone ?? "neutral";
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (toast.duration === undefined || paused) return;
    const timer = setTimeout(() => dismissRef.current(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, paused]);

  return (
    <div
      class={`ds-toast ds-toast-${tone}`}
      role={tone === "danger" ? "alert" : "status"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusIn={() => setFocused(true)}
      onFocusOut={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!next || !event.currentTarget.contains(next)) setFocused(false);
      }}
    >
      <div class="ds-toast-message">{toast.message}</div>
      <Button variant="ghost" size="sm" onClick={() => onDismiss(toast.id)}>
        {dismissLabel}
      </Button>
    </div>
  );
}

export function ToastRegion({
  toasts,
  onDismiss,
  label = "Notifications",
  dismissLabel = "Dismiss",
}: ToastRegionProps): JSX.Element {
  return (
    <div class="ds-toast-region" role="region" aria-label={label}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onDismiss={onDismiss}
          dismissLabel={dismissLabel}
        />
      ))}
    </div>
  );
}
