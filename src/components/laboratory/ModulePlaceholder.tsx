import { Badge } from '../ui/Badge'
import { cn } from '../../utils/cn'
import type { LabModuleDefinition } from '../../types/app'

interface ModulePlaceholderProps {
  module: LabModuleDefinition
}

export function ModulePlaceholder({ module }: ModulePlaceholderProps) {
  const Icon = module.icon

  return (
    <div className="pointer-events-auto flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div
        className={cn(
          'lab-floating-panel w-full max-w-xl p-5',
          'sm:p-6',
        )}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-violet-400/25 bg-violet-400/10 text-violet-200">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-100">
                {module.label}
              </h2>
              <Badge tone="planned">Planned</Badge>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              {module.description}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              This module is intentionally not implemented. It is shown here as a
              labeled placeholder so the workbench does not present unfinished
              behavior as a working feature.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
