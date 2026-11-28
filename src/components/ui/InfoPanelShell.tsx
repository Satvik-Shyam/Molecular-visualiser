import type { ReactNode } from 'react'
import type { LabModuleDefinition } from '../../types/app'
import { Badge } from './Badge'

interface InfoPanelShellProps {
  module: LabModuleDefinition
  children: ReactNode
  eyebrow?: string
}

export function InfoPanelShell({
  module,
  children,
  eyebrow = 'Inspector',
}: InfoPanelShellProps) {
  const Icon = module.icon
  const isPlanned = module.status === 'coming-soon'

  return (
    <aside
      aria-label={`${module.label} information`}
      className="lab-scroll-area flex h-full flex-col gap-3 border-t border-slate-800 bg-slate-950 p-3 xl:border-l xl:border-t-0 xl:p-4"
    >
      <header className="lab-panel p-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {eyebrow}
              </p>
              {isPlanned && <Badge tone="planned">Planned</Badge>}
            </div>
            <h2 className="mt-1 text-sm font-semibold text-slate-100">
              {module.label}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {module.description}
            </p>
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-3">{children}</div>
    </aside>
  )
}
