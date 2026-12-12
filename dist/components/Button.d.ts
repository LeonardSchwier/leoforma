import type { ButtonHTMLAttributes, ComponentChildren, JSX } from "preact";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";
export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size" | "loading"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    children: ComponentChildren;
}
export declare function Button({ variant, size, loading, disabled, type, className, class: classAttr, onClick, "aria-disabled": ariaDisabled, children, ...rest }: ButtonProps): JSX.Element;
