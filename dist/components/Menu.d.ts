import type { ComponentChildren, JSX } from "preact";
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
export declare function Menu({ label, trigger, items, align, disabled, title, className, triggerClassName, }: MenuProps): JSX.Element;
