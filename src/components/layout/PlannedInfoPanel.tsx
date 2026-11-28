import type { LabModuleDefinition } from '../../types/app'
import { Badge } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { Panel } from '../ui/Panel'

interface PlannedInfoPanelProps {
  module: LabModuleDefinition
}

export function PlannedInfoPanel({ module }: PlannedInfoPanelProps) {
  return (
    <InfoPanelShell module={module} eyebrow="Planned module">
      <Panel title="Status">
        <div className="flex items-center gap-2">
          <Badge tone="planned">Not implemented</Badge>
          <span className="text-xs text-slate-400">
            This workspace is intentionally unavailable.
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {module.description} This milestone keeps the module clearly marked as
          planned rather than presenting an incomplete simulation.
        </p>
      </Panel>
      <Panel title="Available now">
        <p className="text-sm leading-relaxed text-slate-400">
          Use Molecule Explorer, Molecular Library, Molecule Builder, What-If Lab,
          or Reaction Lab for working tools.
        </p>
      </Panel>
    </InfoPanelShell>
  )
}
