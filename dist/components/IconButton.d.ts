import type { ButtonHTMLAttributes, ComponentChildren, JSX } from "preact";
export type IconButtonSize = "sm" | "md";
export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size" | "label" | "aria-label" | "title" | "loading" | "icon"> {
    icon: ComponentChildren;
    label: string;
    size?: IconButtonSize;
    active?: boolean;
    loading?: boolean;
}
export declare function IconButton({ icon, label, size, active, loading, disabled, type, className, class: classAttr, onClick, "aria-disabled": ariaDisabled, ...rest }: IconButtonProps): JSX.Element;
