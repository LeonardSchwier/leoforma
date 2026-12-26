import type { JSX } from "preact";
export interface SpinnerProps {
    size?: number;
    label?: string;
    className?: string;
}
export declare function Spinner({ size, label, className }: SpinnerProps): JSX.Element;
