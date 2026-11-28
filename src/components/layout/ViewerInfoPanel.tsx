import { Badge, type BadgeTone } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { Panel } from '../ui/Panel'
import { getElementInfo } from '../../chemistry/elements/elementData'
import { useViewerStore } from '../../hooks/useAppStore'
import type { LabModuleDefinition } from '../../types/app'
import {
  MOLECULAR_GEOMETRY_LABELS,
  type PolarityClassification,
} from '../../types/molecularLibrary'
import type { RenderingMode } from '../../types/viewer'

const MODE_LABELS: Record<RenderingMode, string> = {
  'ball-and-stick': 'Ball and stick',
  'space-filling': 'Space filling',
  wireframe: 'Wireframe',
}

const POLARITY_BADGE_TONES: Record<PolarityClassification, BadgeTone> = {
  polar: 'warning',
  nonpolar: 'success',
}

interface ViewerInfoPanelProps {
  module: LabModuleDefinition
}

export function ViewerInfoPanel({ module }: ViewerInfoPanelProps) {
  const activeMolecule = useViewerStore((state) => state.activeMolecule)
  const selectedAtomId = useViewerStore((state) => state.selectedAtomId)
  const renderingMode = useViewerStore((state) => state.renderingMode)
  const selectedAtom = activeMolecule.atoms.find(
    (atom) => atom.id === selectedAtomId,
  )
  const element = selectedAtom ? getElementInfo(selectedAtom.element) : null
  const { geometry, properties } = activeMolecule

  return (
    <InfoPanelShell module={module}>
      <Panel title="Molecule">
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Name
            </dt>
            <dd className="font-medium text-slate-200">{activeMolecule.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Formula
            </dt>
            <dd className="font-medium text-cyan-200">{activeMolecule.formula}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Molecular weight
            </dt>
            <dd className="font-medium text-slate-200">
              {activeMolecule.molecularWeight.toFixed(3)} g/mol
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">
              Atoms / bonds
            </dt>
            <dd className="font-medium text-slate-200">
              {activeMolecule.atoms.length} / {activeMolecule.bonds.length}
            </dd>
          </div>
        </dl>
      </Panel>

      <Panel title="Geometry">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-xs uppercase tracking-wider text-slate-500">
            Shape
          </span>
          <Badge tone="neutral">{MOLECULAR_GEOMETRY_LABELS[geometry.kind]}</Badge>
        </div>

        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Bond lengths
        </h3>
        <ul className="mt-2 space-y-1 text-xs">
          {geometry.bondLengths.map((reference) => (
            <li
              key={reference.id}
              className="flex items-center justify-between gap-3"
            >
              <span className="text-slate-400">{reference.label}</span>
              <span className="font-medium text-slate-200">
                {reference.length.toFixed(3)} Å
              </span>
            </li>
          ))}
        </ul>

        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Bond angles
        </h3>
        {geometry.bondAngles.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs">
            {geometry.bondAngles.map((reference) => (
              <li
                key={reference.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-slate-400">{reference.label}</span>
                <span className="font-medium text-slate-200">
                  {reference.angleDegrees.toFixed(1)}°
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            No bond angle is defined for this diatomic molecule.
          </p>
        )}

        {geometry.referenceNote && (
          <p className="mt-3 text-[0.65rem] leading-relaxed text-slate-500">
            {geometry.referenceNote}
          </p>
        )}
      </Panel>

      <Panel title="Properties">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs uppercase tracking-wider text-slate-500">
            Polarity
          </span>
          <Badge tone={POLARITY_BADGE_TONES[properties.polarity.classification]}>
            {properties.polarity.classification}
          </Badge>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {properties.description}
        </p>
        {properties.polarity.note && (
          <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
            {properties.polarity.note}
          </p>
        )}
      </Panel>

      <Panel title="Selection">
        {selectedAtom && element ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-wider text-slate-500">
                Element
              </span>
              <Badge>
                {element.symbol} · {element.name}
              </Badge>
            </div>
            <dl className="space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Atomic number</dt>
                <dd className="text-slate-200">{element.atomicNumber}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Atomic mass</dt>
                <dd className="text-slate-200">
                  {element.atomicMass.toFixed(3)} u
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Category</dt>
                <dd className="text-slate-200">{element.category}</dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-slate-500">
              {element.description}
            </p>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-slate-400">
            Click an atom in the workspace to inspect its element information.
          </p>
        )}
      </Panel>

      <Panel title="Workspace">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-slate-500">Rendering</dt>
            <dd className="text-slate-200">{MODE_LABELS[renderingMode]}</dd>
          </div>
        </dl>
      </Panel>
    </InfoPanelShell>
  )
}
