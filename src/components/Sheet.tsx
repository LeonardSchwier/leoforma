import type { ComponentChildren, JSX } from "preact";
import { cx } from "./cx";
import { Dialog, type DialogDismissReason } from "./Dialog";
import { Icon } from "./icons";
import { IconButton } from "./IconButton";

export type SheetDismissReason = DialogDismissReason;

export interface SheetProps {
  title: string;
  description?: ComponentChildren;
  children?: ComponentChildren;
  actions?: ComponentChildren;
  className?: string;
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  restoreFocus?: boolean;
  initialFocusRef?: { current: HTMLElement | null };
  showCloseButton?: boolean;
  closeLabel?: string;
  onDismiss: (reason: SheetDismissReason) => void;
}

export function Sheet({
  className,
  showCloseButton = true,
  closeLabel = "Close",
  onDismiss,
  children,
  ...rest
}: SheetProps): JSX.Element {
  return (
    <Dialog
      {...rest}
      className={cx("ds-sheet", className)}
      backdropClassName="ds-sheet-backdrop"
      onDismiss={onDismiss}
    >
      {showCloseButton && (
        <IconButton
          className="ds-sheet-close"
          icon={<Icon name="close" size={20} />}
          label={closeLabel}
          size="md"
          onClick={() => onDismiss("close-button")}
        />
      )}
      {children}
    </Dialog>
  );
}
