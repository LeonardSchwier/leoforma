import type { ButtonHTMLAttributes, ComponentChildren, JSX } from "preact";
import { Spinner } from "./Spinner";
import { cx } from "./cx";

export type IconButtonSize = "sm" | "md";

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "size" | "label" | "aria-label" | "title" | "loading" | "icon"
> {
  icon: ComponentChildren;
  label: string;
  size?: IconButtonSize;
  active?: boolean;
  loading?: boolean;
}

export function IconButton({
  icon,
  label,
  size = "sm",
  active,
  loading = false,
  disabled = false,
  type = "button",
  className,
  class: classAttr,
  onClick,
  "aria-disabled": ariaDisabled,
  ...rest
}: IconButtonProps): JSX.Element {
  const busy = loading && !disabled;
  return (
    <button
      {...rest}
      type={type}
      class={cx(
        "ds-icon-btn",
        `ds-icon-btn-${size}`,
        active && "ds-icon-btn-active",
        className as string | undefined,
        classAttr as string | undefined,
      )}
      aria-label={label}
      title={label}
      aria-pressed={active}
      aria-busy={loading || undefined}
      aria-disabled={busy ? "true" : ariaDisabled}
      disabled={Boolean(disabled)}
      onClick={(event) => {
        if (busy) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      }}
    >
      {loading ? <Spinner size={size === "md" ? 20 : 16} /> : icon}
    </button>
  );
}
