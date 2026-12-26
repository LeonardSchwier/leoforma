import type { ComponentChildren, HTMLAttributes, JSX } from "preact";
export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: BadgeTone;
    children: ComponentChildren;
}
export declare function Badge({ tone, className, class: classAttr, children, ...rest }: BadgeProps): JSX.Element;
export interface CardProps extends Omit<JSX.IntrinsicElements["article"], "title"> {
    title?: ComponentChildren;
    raised?: boolean;
    children?: ComponentChildren;
}
export declare function Card({ title, raised, className, class: classAttr, children, ...rest }: CardProps): JSX.Element;
export type EmptyStateSize = "sm" | "md";
export interface EmptyStateProps {
    title: ComponentChildren;
    description?: ComponentChildren;
    icon?: ComponentChildren;
    actions?: ComponentChildren;
    primaryAction?: ComponentChildren;
    secondaryAction?: ComponentChildren;
    size?: EmptyStateSize;
    className?: string;
}
export declare function EmptyState({ title, description, icon, actions, primaryAction, secondaryAction, size, className, }: EmptyStateProps): JSX.Element;
