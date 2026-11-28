import type { LabModuleDefinition } from '../../types/app'
import {
  MOLECULAR_GEOMETRY_LABELS,
  type PolarityClassification,
} from '../../types/molecularLibrary'
import { ELEMENTS } from '../../chemistry/elements/elementData'
import { getElectronegativity } from '../../data/chemistry/electronegativity'
import {
  getCurrentGeometryLabel,
  getWhatIfExplanation,
  isWhatIfModified,
} from '../../chemistry/geometry/whatIfExplanations'
import { getReferenceParameters } from '../../chemistry/geometry/whatIfGeometry'
import { getDipoleExplanation } from '../../chemistry/dipole/dipoleExplanations'
import { useWhatIfStore } from '../../hooks/useAppStore'
import { Badge, type BadgeTone } from '../ui/Badge'
import { InfoPanelShell } from '../ui/InfoPanelShell'
import { Panel } from '../ui/Panel'

interface WhatIfInfoPanelProps {
  module: LabModuleDefinition
}

function formatValue(value: number, digits: number): string {
  return value.toFixed(digits)
}

function formatDifference(value: number, reference: number, digits: number): string {
  const difference = value - reference

  if (Math.abs(difference) < 1e-6) {
    return 'unchanged'
  }

  return `${difference > 0 ? '+' : '−'}${Math.abs(difference).toFixed(digits)}`
}

function formatDirection(
  direction: { x: number; y: number; z: number } | null,
): string {
  if (!direction) {
    return 'Not meaningful (effectively zero)'
  }

  return `(${direction.x.toFixed(2)}, ${direction.y.toFixed(2)}, ${direction.z.toFixed(2)})`
}

function formatPolarity(polar: boolean): string {
  return polar ? 'Polar' : 'Effectively nonpolar'
}

function polarityBadgeTone(polar: boolean): BadgeTone {
  return polar ? 'warning' : 'success'
}

function referenceBadgeTone(
  classification: PolarityClassification,
): BadgeTone {
  return classification === 'polar' ? 'warning' : 'success'
}

function formatElement(symbol: string): string {
  const info = ELEMENTS[symbol as keyof typeof ELEMENTS]
  const electronegativity = getElectronegativity(
    symbol as keyof typeof ELEMENTS,
  )

  return `${symbol} · Z=${info.atomicNumber} · EN ${electronegativity.toFixed(2)}`
}

export function WhatIfInfoPanel({ module }: WhatIfInfoPanelProps) {
  const selectedMoleculeId = useWhatIfStore((state) => state.selectedMoleculeId)
  const referenceMolecule = useWhatIfStore((state) => state.referenceMolecule)
  const modifiedMolecule = useWhatIfStore((state) => state.modifiedMolecule)
  const referenceDipole = useWhatIfStore((state) => state.referenceDipole)
  const modifiedDipole = useWhatIfStore((state) => state.modifiedDipole)
  const angleDegrees = useWhatIfStore((state) => state.angleDegrees)
  const bondLength = useWhatIfStore((state) => state.bondLength)
  const experimentMode = useWhatIfStore((state) => state.experimentMode)
  const activeSubstitution = useWhatIfStore((state) => state.activeSubstitution)

  const referenceParameters = getReferenceParameters(referenceMolecule)
  const explanationInput = {
    moleculeId: selectedMoleculeId,
    angleDegrees,
    referenceAngleDegrees: referenceParameters.angleDegrees,
    bondLength,
    referenceBondLength: referenceParameters.bondLength,
  }
  const geometryModified = isWhatIfModified(explanationInput)
  const modified = Boolean(activeSubstitution) || geometryModified
  const geometryLabel = activeSubstitution
    ? `${MOLECULAR_GEOMETRY_LABELS[modifiedMolecule.geometry.kind]} (model)`
    : getCurrentGeometryLabel(explanationInput)
  const angleReferences = referenceMolecule.geometry.bondAngles
  const lengthReferences = referenceMolecule.geometry.bondLengths
  const referenceClassification = referenceMolecule.properties.polarity.classification

  const comparisonRows: readonly {
    property: string
    original: string
    modified: string
  }[] = [
    {
      property: 'Formula',
      original: referenceMolecule.formula,
      modified: modifiedMolecule.formula,
    },
    {
      property: 'Molecular weight',
      original: `${formatValue(referenceMolecule.molecularWeight, 3)} g/mol`,
      modified: `${formatValue(modifiedMolecule.molecularWeight, 3)} g/mol`,
    },
    {
      property: 'Molecular geometry',
      original: MOLECULAR_GEOMETRY_LABELS[referenceMolecule.geometry.kind],
      modified: geometryLabel,
    },
    {
      property: 'Bond angles',
      original: angleReferences
        .map((reference) => `${formatValue(reference.angleDegrees, 1)}°`)
        .join(', '),
      modified: modifiedMolecule.geometry.bondAngles
        .map((reference) => `${formatValue(reference.angleDegrees, 1)}°`)
        .join(', '),
    },
    {
      property: 'Bond lengths',
      original: lengthReferences
        .map((reference) => `${formatValue(reference.length, 2)} Å`)
        .join(', '),
      modified: modifiedMolecule.geometry.bondLengths
        .map((reference) => `${formatValue(reference.length, 2)} Å`)
        .join(', '),
    },
    {
      property: 'Net dipole',
      original: `${formatValue(referenceDipole.magnitude, 3)} model units`,
      modified: `${formatValue(modifiedDipole.magnitude, 3)} model units`,
    },
    {
      property: 'Polarity',
      original: formatPolarity(referenceDipole.polar),
      modified: formatPolarity(modifiedDipole.polar),
    },
  ]

  return (
    <InfoPanelShell module={module}>
      <Panel title="Experiment status" className="p-3">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={modified ? 'warning' : 'success'}>
              {activeSubstitution
                ? 'Atom substitution'
                : geometryModified
                  ? 'Modified geometry'
                  : 'Reference geometry'}
            </Badge>
            <span className="text-xs text-slate-400">
              {modifiedMolecule.name} · {modifiedMolecule.formula}
            </span>
          </div>
          <div>
            <span className="block text-[0.65rem] uppercase tracking-wider text-slate-500">
              Current geometry label
            </span>
            <span className="mt-1 block text-sm text-slate-200">
              {geometryLabel}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            {activeSubstitution
              ? activeSubstitution.explanation
              : getWhatIfExplanation(explanationInput)}
          </p>
        </div>
      </Panel>

      {activeSubstitution && (
        <Panel title="Atom substitution" className="p-3">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                {activeSubstitution.fromElement} → {activeSubstitution.toElement}
              </Badge>
              <Badge tone="neutral">
                {experimentMode === 'substitution' ? 'Structural model' : 'Stored result'}
              </Badge>
              <Badge tone="warning">Geometry not experimentally validated</Badge>
            </div>
            <div className="space-y-1 font-mono text-[0.65rem] text-slate-400">
              <p>Original: {formatElement(activeSubstitution.fromElement)}</p>
              <p>Replacement: {formatElement(activeSubstitution.toElement)}</p>
            </div>
            <div>
              <span className="block text-[0.65rem] uppercase tracking-wider text-slate-500">
                Changed atom and bonds
              </span>
              {activeSubstitution.changes.map((change) => (
                <p
                  key={change.atomId}
                  className="mt-1 font-mono text-[0.65rem] leading-relaxed text-slate-400"
                >
                  {change.atomId} · {change.bondIds.join(', ')}
                </p>
              ))}
            </div>
            {activeSubstitution.warnings.length > 0 && (
              <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2">
                {activeSubstitution.warnings.map((warning) => (
                  <p
                    key={warning}
                    className="text-[0.65rem] leading-relaxed text-amber-200"
                  >
                    {warning}
                  </p>
                ))}
              </div>
            )}
          </div>
        </Panel>
      )}

      <Panel title="Original vs modified" className="p-3">
        <div className="overflow-hidden rounded-lg border border-slate-800">
          <div className="grid grid-cols-3 gap-2 bg-slate-800/60 px-2 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-400">
            <span>Property</span>
            <span>Original</span>
            <span>Modified</span>
          </div>
          {comparisonRows.map((row) => (
            <div
              key={row.property}
              className="grid grid-cols-3 gap-2 border-t border-slate-800 px-2 py-1.5 text-[0.7rem] text-slate-300"
            >
              <span className="text-slate-500">{row.property}</span>
              <span>{row.original}</span>
              <span>{row.modified}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Molecular polarity" className="p-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={polarityBadgeTone(modifiedDipole.polar)}>
              {formatPolarity(modifiedDipole.polar)} (calculated)
            </Badge>
            <Badge tone="neutral">Approximate model</Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
              <span className="block text-[0.65rem] text-slate-500">
                Resultant magnitude
              </span>
              <span className="mt-1 block font-mono text-slate-200">
                {formatValue(modifiedDipole.magnitude, 3)}
              </span>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
              <span className="block text-[0.65rem] text-slate-500">
                Change from original
              </span>
              <span className="mt-1 block font-mono text-slate-200">
                {formatDifference(
                  modifiedDipole.magnitude,
                  referenceDipole.magnitude,
                  3,
                )}
              </span>
            </div>
          </div>
          <div>
            <span className="block text-[0.65rem] uppercase tracking-wider text-slate-500">
              Dipole direction
            </span>
            <span className="mt-1 block font-mono text-xs text-slate-300">
              {formatDirection(modifiedDipole.direction)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[0.65rem] text-slate-500">
            <span>Zero-resultant tolerance: {modifiedDipole.tolerance}</span>
            <span>·</span>
            <span>
              Reference classification:
              <Badge tone={referenceBadgeTone(referenceClassification)} className="ml-1">
                {referenceClassification}
              </Badge>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            {activeSubstitution
              ? activeSubstitution.explanation
              : getDipoleExplanation({
                  moleculeId: selectedMoleculeId,
                  angleDegrees,
                  dipole: modifiedDipole,
                })}
          </p>
        </div>
      </Panel>

      <Panel title="Bond dipole contributions" className="p-3">
        <div className="space-y-2">
          {modifiedDipole.bondContributions.map((contribution) => (
            <div
              key={contribution.bondId}
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-200">
                  {contribution.lessElectronegativeElement}δ+ →{' '}
                  {contribution.moreElectronegativeElement}δ−
                </span>
                <span className="font-mono text-[0.65rem] text-amber-200">
                  {formatValue(contribution.relativeStrength, 3)} model units
                </span>
              </div>
              <p className="mt-1 font-mono text-[0.65rem] text-slate-500">
                ΔEN {formatValue(contribution.electronegativityDifference, 2)} ·
                vector ({formatValue(contribution.dipoleVector.x, 2)},{' '}
                {formatValue(contribution.dipoleVector.y, 2)},{' '}
                {formatValue(contribution.dipoleVector.z, 2)})
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Bond angles" className="p-3">
        <div className="space-y-2">
          {angleReferences.map((referenceAngle, index) => {
            const modifiedAngle =
              modifiedMolecule.geometry.bondAngles[index]?.angleDegrees ??
              referenceAngle.angleDegrees

            return (
              <div
                key={referenceAngle.id}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-300">
                    {formatValue(modifiedAngle, 1)}°
                  </span>
                  <span className="font-mono text-[0.65rem] text-slate-500">
                    {formatDifference(
                      modifiedAngle,
                      referenceAngle.angleDegrees,
                      1,
                    )}
                  </span>
                </div>
                <p className="mt-1 text-[0.65rem] text-slate-500">
                  Original: {formatValue(referenceAngle.angleDegrees, 1)}°
                </p>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel title="Bond lengths" className="p-3">
        <div className="space-y-2">
          {lengthReferences.map((referenceLength, index) => {
            const modifiedLength =
              modifiedMolecule.geometry.bondLengths[index]?.length ??
              referenceLength.length

            return (
              <div
                key={referenceLength.id}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-300">
                    {formatValue(modifiedLength, 2)} Å
                  </span>
                  <span className="font-mono text-[0.65rem] text-slate-500">
                    {formatDifference(
                      modifiedLength,
                      referenceLength.length,
                      2,
                    )}
                  </span>
                </div>
                <p className="mt-1 text-[0.65rem] text-slate-500">
                  Original: {formatValue(referenceLength.length, 2)} Å
                </p>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel title="Interpretation limits" className="p-3">
        <p className="text-xs leading-relaxed text-slate-400">
          Bond dipoles use rounded Pauling electronegativities for direction and
          calibrated relative coefficients for approximate strength. Substituted
          structures use approximate starting geometry and are not reaction
          pathways, equilibrium predictions, Debye values, or quantum-chemical
          results.
        </p>
      </Panel>
    </InfoPanelShell>
  )
}
