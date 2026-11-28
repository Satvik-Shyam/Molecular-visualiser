import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface SegmentedControlOption<T extends string | number> {
  value: T
  label: ReactNode
  title?: string
}

interface SegmentedControlProps<T extends string | number> {
  label: string
  value: T
  options: readonly SegmentedControlOption<T>[]
  onChange: (value: T) => void
  className?: string
}

export function SegmentedControl<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.title}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn('lab-chip', value === option.value && 'lab-chip-active')}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
