import type { ComponentChildren, JSX, TargetedKeyboardEvent } from "preact";
import { useRef } from "preact/hooks";
import { cx } from "./cx";
import { isPlainKeyPress } from "./keyboard";
import { nextRovingIndex, rovingTabStop } from "./rovingKeys";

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

export function SegmentedControl<V extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<V>): JSX.Element {
  const groupRef = useRef<HTMLDivElement>(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const enabled = options.map((option) => !option.disabled);
  const tabStop = rovingTabStop(selectedIndex, enabled);

  function onKeyDown(event: TargetedKeyboardEvent<HTMLDivElement>) {
    if (!isPlainKeyPress(event)) return;
    const next = nextRovingIndex(event.key, tabStop, enabled);
    if (next === null) return;
    event.preventDefault();
    onChange(options[next]!.value);
    const radios = groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    radios?.[next]?.focus();
  }

  return (
    <div
      ref={groupRef}
      class={cx("ds-segmented", className)}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((option, index) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          class="ds-segmented-option"
          aria-checked={option.value === value}
          tabIndex={index === tabStop ? 0 : -1}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
