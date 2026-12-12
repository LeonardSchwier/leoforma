import type { ComponentChildren, JSX } from "preact";
export interface SegmentedOption<V extends string> {
    value: V;
    label: ComponentChildren;
    disabled?: boolean;
}
export interface SegmentedControlProps<V extends string> {
    label: string;
    options: readonly SegmentedOption<V>[];
    value: V;
    onChange: (value: V) => void;
    className?: string;
}
export declare function SegmentedControl<V extends string>({ label, options, value, onChange, className, }: SegmentedControlProps<V>): JSX.Element;
