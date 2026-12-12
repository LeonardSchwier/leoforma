import type { ComponentChildren, InputHTMLAttributes, JSX, SelectHTMLAttributes, TextareaHTMLAttributes } from "preact";
interface FieldProps {
    label: string;
    hint?: ComponentChildren;
    error?: ComponentChildren;
}
export type InputProps = FieldProps & InputHTMLAttributes<HTMLInputElement>;
export declare function Input({ label, hint, error, id, className, class: classAttr, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }: InputProps): JSX.Element;
export type TextareaProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;
export declare function Textarea({ label, hint, error, id, className, class: classAttr, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }: TextareaProps): JSX.Element;
export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}
export type SelectProps = FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "role"> & {
    options: readonly SelectOption[];
};
export declare function Select({ label, hint, error, id, className, class: classAttr, options, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...rest }: SelectProps): JSX.Element;
export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "label" | "role"> & {
    label: ComponentChildren;
};
export declare function Checkbox({ label, className, class: classAttr, ...rest }: CheckboxProps): JSX.Element;
export type SwitchProps = CheckboxProps;
export declare function Switch({ label, className, class: classAttr, ...rest }: SwitchProps): JSX.Element;
export {};
