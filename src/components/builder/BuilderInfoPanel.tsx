import { Badge } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { Panel } from '../ui/Panel'
import { getConnectedBonds } from '../../chemistry/core/moleculeGraph'
import { getElementInfo } from '../../chemistry/elements/elementData'
import { calculateBondOrderSum, validateValence } from '../../chemistry/validation/valence'
import { useBuilderStore } from '../../hooks/useAppStore'
import type { LabModuleDefinition } from '../../types/app'
import type { BuilderMode, EditableBondOrder } from '../../types/builder'
import type { Vec3 } from '../../chemistry/core/molecule'
import { cn } from '../../utils/cn'

const MODE_LABELS: Record<BuilderMode, string> = {
  select: 'Select / move',
  'add-atom': 'Add atom',
  bond: 'Add bond',
}

const BOND_ORDER_LABELS: Record<EditableBondOrder, string> = {
  single: 'Single',
  double: 'Double',
  triple: 'Triple',
}

const WARNING_BUTTON_CLASS = 'lab-button lab-button-danger px-2 py-1 text-xs'

function formatPosition(position: Vec3): string {
  return `${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}`
}

interface BuilderInfoPanelProps {
  module: LabModuleDefinition
}

export function BuilderInfoPanel({ module }: BuilderInfoPanelProps) {
  const molecule = useBuilderStore((state) => state.molecule)
  const mode = useBuilderStore((state) => state.mode)
  const selectedElement = useBuilderStore((state) => state.selectedElement)
  const selectedAtomId = useBuilderStore((state) => state.selectedAtomId)
  const selectedBondId = useBuilderStore((state) => state.selectedBondId)
  const setSelectedBondOrder = useBuilderStore((state) => state.setSelectedBondOrder)
  const deleteAtomById = useBuilderStore((state) => state.deleteAtomById)
  const deleteBondById = useBuilderStore((state) => state.deleteBondById)

  const selectedAtom = molecule.atoms.find((atom) => atom.id === selectedAtomId)
  const selectedBond = molecule.bonds.find((bond) => bond.id === selectedBondId)
  const warnings = validateValence(molecule)
  const selectedAtomWarnings = selectedAtom
    ? warnings.filter((warning) => warning.atomId === selectedAtom.id)
    : []
  const molecularWeight = molecule.atoms.reduce(
    (total, atom) => total + getElementInfo(atom.element).atomicMass,
    0,
  )

  const sourceAtom = selectedBond
    ? molecule.atoms.find((atom) => atom.id === selectedBond.sourceId)
    : undefined
  const targetAtom = selectedBond
    ? molecule.atoms.find((atom) => atom.id === selectedBond.targetId)
    : undefined

  return (
    <InfoPanelShell module={module}>
      <Panel title="Builder molecule">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">Name</dt>
            <dd className="font-medium text-slate-200">{molecule.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">Formula</dt>
            <dd className="font-medium text-cyan-200">
              {molecule.formula || 'Not computed'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Molecular weight
            </dt>
            <dd className="font-medium text-slate-200">
              {molecularWeight.toFixed(3)} g/mol
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">Tool</dt>
            <dd className="font-medium text-slate-200">{MODE_LABELS[mode]}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Active element
            </dt>
            <dd className="font-medium text-slate-200">{selectedElement}</dd>
          </div>
        </dl>
      </Panel>

      <Panel title="Selection">
        {selectedAtom ? (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{selectedAtom.id}</Badge>
              <Badge tone="neutral">
                {getElementInfo(selectedAtom.element).name}
              </Badge>
            </div>
            <dl className="space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Position</dt>
                <dd className="font-mono text-xs text-slate-200">
                  {formatPosition(selectedAtom.position)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Bond-order sum</dt>
                <dd className="text-slate-200">
                  {calculateBondOrderSum(molecule, selectedAtom.id)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Connected bonds</dt>
                <dd className="text-slate-200">
                  {getConnectedBonds(molecule, selectedAtom.id).length}
                </dd>
              </div>
            </dl>
            {selectedAtomWarnings.map((warning) => (
              <p key={warning.atomId} className="text-xs leading-relaxed text-amber-300">
                {warning.message}
              </p>
            ))}
            <p className="text-xs leading-relaxed text-slate-500">
              Drag the translation handles in the workspace to move this atom.
            </p>
            <button
              type="button"
              onClick={() => deleteAtomById(selectedAtom.id)}
              className={WARNING_BUTTON_CLASS}
            >
              Delete atom
            </button>
          </div>
        ) : selectedBond && sourceAtom && targetAtom ? (
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{selectedBond.id}</Badge>
              <Badge tone="neutral">
                {getElementInfo(sourceAtom.element).symbol} –{' '}
                {getElementInfo(targetAtom.element).symbol}
              </Badge>
            </div>
            <dl className="space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Order</dt>
                <dd className="text-slate-200">{selectedBond.order}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Source</dt>
                <dd className="text-slate-200">{sourceAtom.id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Target</dt>
                <dd className="text-slate-200">{targetAtom.id}</dd>
              </div>
            </dl>
            <div>
              <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">
                Change order
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['single', 'double', 'triple'] as const).map((order) => (
                  <button
                    key={order}
                    type="button"
                    onClick={() => setSelectedBondOrder(order)}
                    aria-pressed={selectedBond.order === order}
                    className={cn(
                      'lab-chip',
                      selectedBond.order === order && 'lab-chip-active',
                    )}
                  >
                    {BOND_ORDER_LABELS[order]}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => deleteBondById(selectedBond.id)}
              className={WARNING_BUTTON_CLASS}
            >
              Delete bond
            </button>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-slate-400">
            Click an atom or bond in the workspace to inspect and edit it.
          </p>
        )}
      </Panel>

      <Panel title="Basic validation">
        {warnings.length === 0 ? (
          <p className="text-sm leading-relaxed text-emerald-300">
            No simple valence warnings for the current bonded atoms.
          </p>
        ) : (
          <ul className="space-y-2 text-xs text-amber-300">
            {warnings.map((warning) => (
              <li key={warning.atomId} className="leading-relaxed">
                <span className="font-semibold">{warning.atomId}:</span>{' '}
                {warning.message}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[0.7rem] leading-relaxed text-slate-500">
          These are introductory bond-count checks only. Phosphorus and sulfur use
          simplified ranges.
        </p>
      </Panel>

      <Panel title="Workspace">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-slate-500">Atoms / bonds</dt>
            <dd className="text-slate-200">
              {molecule.atoms.length} / {molecule.bonds.length}
            </dd>
          </div>
        </dl>
      </Panel>
    </InfoPanelShell>
  )
}
