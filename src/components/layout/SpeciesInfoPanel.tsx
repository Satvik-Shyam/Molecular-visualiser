import { Panel } from '../ui/Panel'
import { Badge } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { useSpeciesExplorerStore } from '../../store/slices/speciesExplorerSlice'
import { getChemicalSpeciesById } from '../../data/chemicalSpecies/speciesRegistry'
import type { LabModuleDefinition } from '../../types/app'

interface SpeciesInfoPanelProps {
  module: LabModuleDefinition
}

export function SpeciesInfoPanel({ module }: SpeciesInfoPanelProps) {
  const selectedSpeciesId = useSpeciesExplorerStore((s) => s.selectedSpeciesId)
  const properties = useSpeciesExplorerStore((s) => s.properties)
  const structure = useSpeciesExplorerStore((s) => s.structure)
  const selected = selectedSpeciesId ? getChemicalSpeciesById(selectedSpeciesId) : undefined

  return (
    <InfoPanelShell module={module}>
      <Panel title="Species">
        {selected ? (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Name</dt><dd className="text-slate-200">{selected.name}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Formula</dt><dd className="text-cyan-200">{properties?.molecularFormula ?? selected.displayFormula}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Charge</dt><dd><Badge tone={selected.charge < 0 ? 'warning' : 'success'}>{selected.charge > 0 ? `+${selected.charge}` : selected.charge}</Badge></dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Category</dt><dd className="text-slate-200">{selected.category.replace('-', ' ')}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-slate-400">Select a species to inspect its data.</p>
        )}
      </Panel>

      <Panel title="Structure">
        {structure?.molecule ? (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Atoms</dt><dd className="text-slate-200">{structure.molecule.atoms.length}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Bonds</dt><dd className="text-slate-200">{structure.molecule.bonds.length}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Source</dt><dd className="text-slate-200">{structure.source}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-slate-400">No structure loaded.</p>
        )}
        {structure?.message && <p className="mt-2 text-[0.65rem] text-slate-500">{structure.message}</p>}
      </Panel>

      <Panel title="Notes">
        <ul className="list-disc space-y-1 pl-4 text-xs text-slate-400">
          {(selected?.educationalNotes ?? ['Select a species to see educational notes.']).map((n) => <li key={n}>{n}</li>)}
        </ul>
      </Panel>
    </InfoPanelShell>
  )
}
