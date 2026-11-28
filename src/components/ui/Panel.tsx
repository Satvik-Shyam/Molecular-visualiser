import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface PanelProps {
  title: string
  children: ReactNode
  className?: string
}

export function Panel({ title, children, className }: PanelProps) {
  return (
    <section
      className={cn('lab-panel', className)}
    >
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </h2>
      {children}
    </section>
  )
}
