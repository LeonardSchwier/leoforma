import type { ComponentChildren, JSX } from "preact";
export interface TabItem {
    id: string;
    label: ComponentChildren;
    panel: ComponentChildren;
    disabled?: boolean;
}
export interface TabsProps {
    label: string;
    items: readonly TabItem[];
    value: string;
    onChange: (id: string) => void;
    className?: string;
}
export declare function Tabs({ label, items, value, onChange, className }: TabsProps): JSX.Element;
