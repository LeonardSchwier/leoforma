import type { ButtonHTMLAttributes, ComponentChildren, JSX } from "preact";
import { Spinner } from "./Spinner";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "size" | "loading"
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ComponentChildren;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className,
  class: classAttr,
  onClick,
  "aria-disabled": ariaDisabled,
  children,
  ...rest
}: ButtonProps): JSX.Element {
  const busy = loading && !disabled;
  return (
    <button
      {...rest}
      type={type}
      class={cx(
        "ds-btn",
        `ds-btn-${variant}`,
        `ds-btn-${size}`,
        className as string | undefined,
        classAttr as string | undefined,
      )}
      disabled={Boolean(disabled)}
      aria-disabled={busy ? "true" : ariaDisabled}
      aria-busy={loading || undefined}
      onClick={(event) => {
        if (busy) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      }}
    >
      {loading && (
        <span class="ds-btn-spinner">
          <Spinner size={16} />
        </span>
      )}
      {children}
    </button>
  );
}
