import type { HTMLAttributes, JSX, VNode } from "preact";
export type TooltipPlacement = "top" | "bottom" | "left" | "right";
type TriggerProps = HTMLAttributes<HTMLElement> & {
    "aria-describedby"?: string;
};
export interface TooltipProps {
    content: string;
    placement?: TooltipPlacement;
    delay?: number;
    disabled?: boolean;
    children: VNode<TriggerProps>;
}
export declare function Tooltip({ content, placement, delay, disabled, children, }: TooltipProps): JSX.Element;
export {};
