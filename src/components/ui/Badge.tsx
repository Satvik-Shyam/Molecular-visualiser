import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type BadgeTone =
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'planned'

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
  neutral: 'border-slate-700 bg-slate-800 text-slate-300',
  success: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  warning: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  danger: 'border-red-400/30 bg-red-400/10 text-red-200',
  planned: 'border-violet-400/30 bg-violet-400/10 text-violet-200',
}

interface BadgeProps {
  children: ReactNode
  className?: string
  tone?: BadgeTone
}

export function Badge({ children, className, tone = 'accent' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
