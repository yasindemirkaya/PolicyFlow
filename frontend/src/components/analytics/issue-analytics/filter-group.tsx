import { Button } from "@/components/ui/button";

import type { FilterOption } from "./types";

interface FilterGroupProps<T extends string> {
  label: string;
  options: FilterOption<T>[];
  value: T;
  disabled?: boolean;
  onChange: (value: T) => void;
}

// Single-select segmented control built from outline/default buttons.
export default function FilterGroup<T extends string>({
  label,
  options,
  value,
  disabled,
  onChange,
}: FilterGroupProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </span>

      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = option.value === value;

          return (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              aria-pressed={isActive}
              disabled={disabled}
              onClick={() => {
                if (!isActive) onChange(option.value);
              }}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
