import { RotateCcw, Undo2 } from 'lucide-react'
import {
  getReferenceParameters,
  WHAT_IF_CONSTRAINTS,
} from '../../../chemistry/geometry/whatIfGeometry'
import { ELEMENTS } from '../../../chemistry/elements/elementData'
import { getElectronegativity } from '../../../data/chemistry/electronegativity'
import { getSubstitutionDefinitionsForMolecule } from '../../../data/chemistry/substitutions'
import { getWhatIfLibraryEntry } from '../../../data/molecules/whatIfLibrary'
import { useViewerStore, useWhatIfStore } from '../../../hooks/useAppStore'
import { VECTOR_SCALE_LIMITS } from '../../../types/dipole'
import type { ElementSymbol } from '../../../chemistry/core/molecule'
import {
  WHAT_IF_MOLECULE_IDS,
  type WhatIfMoleculeId,
} from '../../../types/whatIf'
import { cn } from '../../../utils/cn'
import { Badge } from '../../ui/Badge'

function formatElement(symbol: ElementSymbol): string {
  const info = ELEMENTS[symbol]
  return `${symbol} · Z=${info.atomicNumber} · EN ${getElectronegativity(symbol).toFixed(2)}`
}

export function WhatIfLabModule() {
  const selectedMoleculeId = useWhatIfStore((state) => state.selectedMoleculeId)
  const referenceMolecule = useWhatIfStore((state) => state.referenceMolecule)
  const modifiedMolecule = useWhatIfStore((state) => state.modifiedMolecule)
  const angleDegrees = useWhatIfStore((state) => state.angleDegrees)
  const bondLength = useWhatIfStore((state) => state.bondLength)
  const experimentMode = useWhatIfStore((state) => state.experimentMode)
  const activeSubstitution = useWhatIfStore((state) => state.activeSubstitution)
  const statusMessage = useWhatIfStore((state) => state.statusMessage)
  const setMolecule = useWhatIfStore((state) => state.setMolecule)
  const setExperimentMode = useWhatIfStore((state) => state.setExperimentMode)
  const setAngleDegrees = useWhatIfStore((state) => state.setAngleDegrees)
  const setBondLength = useWhatIfStore((state) => state.setBondLength)
  const applySubstitution = useWhatIfStore((state) => state.applySubstitution)
  const undoSubstitution = useWhatIfStore((state) => state.undoSubstitution)
  const resetExperiment = useWhatIfStore((state) => state.resetExperiment)
  const restoreOriginal = useWhatIfStore((state) => state.restoreOriginal)
  const showBondDipoles = useWhatIfStore((state) => state.showBondDipoles)
  const showPartialChargeLabels = useWhatIfStore(
    (state) => state.showPartialChargeLabels,
  )
  const showResultantDipole = useWhatIfStore(
    (state) => state.showResultantDipole,
  )
  const vectorScale = useWhatIfStore((state) => state.vectorScale)
  const cameraSyncEnabled = useWhatIfStore((state) => state.cameraSyncEnabled)
  const setCameraSyncEnabled = useWhatIfStore(
    (state) => state.setCameraSyncEnabled,
  )
  const setShowBondDipoles = useWhatIfStore(
    (state) => state.setShowBondDipoles,
  )
  const setShowPartialChargeLabels = useWhatIfStore(
    (state) => state.setShowPartialChargeLabels,
  )
  const setShowResultantDipole = useWhatIfStore(
    (state) => state.setShowResultantDipole,
  )
  const setVectorScale = useWhatIfStore((state) => state.setVectorScale)
  const clearSelection = useViewerStore((state) => state.clearSelection)
  const resetCamera = useViewerStore((state) => state.resetCamera)

  const constraints = WHAT_IF_CONSTRAINTS[selectedMoleculeId]
  const referenceParameters = getReferenceParameters(referenceMolecule)
  const libraryEntries = WHAT_IF_MOLECULE_IDS.map((id) =>
    getWhatIfLibraryEntry(id),
  )
  const substitutions = getSubstitutionDefinitionsForMolecule(selectedMoleculeId)

  function handleMoleculeSelect(id: WhatIfMoleculeId) {
    setMolecule(id)
    clearSelection()
    resetCamera()
  }

  function handleModeSelect(mode: 'geometry' | 'substitution') {
    setExperimentMode(mode)
    clearSelection()
    resetCamera()
  }

  function handleSubstitution(id: Parameters<typeof applySubstitution>[0]) {
    applySubstitution(id)
    clearSelection()
    resetCamera()
  }

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
      <section
        aria-label="What-If Lab controls"
        className="lab-floating-panel pointer-events-auto absolute bottom-3 left-3 top-3 z-10 flex w-[min(20rem,calc(100%-1.5rem))] flex-col overflow-hidden sm:bottom-4 sm:left-4 sm:top-4"
      >
        <header className="border-b border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">What-If Lab</h2>
            <Badge tone="warning">Compare structures</Badge>
          </div>
          <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
            Modify geometry or substitute one atom, then compare the original and
            experimental structures side by side. Results are hypothetical model
            outputs, not stability predictions.
          </p>
        </header>

        <div className="lab-scroll-area flex-1 space-y-4 p-3">
          <div>
            <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Molecule
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {libraryEntries.map((entry) => {
                if (!entry) {
                  return null
                }

                const isSelected = entry.id === selectedMoleculeId

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleMoleculeSelect(entry.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'rounded-lg border px-2 py-2.5 text-left transition-colors',
                      isSelected
                        ? 'border-cyan-400/50 bg-cyan-400/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900',
                    )}
                  >
                    <span className="block text-xs font-semibold text-slate-100">
                      {entry.molecule.name}
                    </span>
                    <span className="mt-0.5 block text-[0.65rem] text-slate-500">
                      {entry.molecule.formula}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-2">
            <button
              type="button"
              onClick={() => handleModeSelect('geometry')}
              aria-pressed={experimentMode === 'geometry'}
              className={cn(
                'rounded-md border px-2 py-2 text-[0.7rem] font-medium transition-colors',
                experimentMode === 'geometry'
                  ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700',
              )}
            >
              Geometry
            </button>
            <button
              type="button"
              onClick={() => handleModeSelect('substitution')}
              aria-pressed={experimentMode === 'substitution'}
              className={cn(
                'rounded-md border px-2 py-2 text-[0.7rem] font-medium transition-colors',
                experimentMode === 'substitution'
                  ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700',
              )}
            >
              Substitution
            </button>
          </div>

          {experimentMode === 'geometry' && (
            <>
              <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="what-if-angle" className="text-xs text-slate-300">
                    Bond angle
                  </label>
                  <span className="font-mono text-xs text-cyan-200">
                    {angleDegrees.toFixed(1)}°
                  </span>
                </div>
                <input
                  id="what-if-angle"
                  type="range"
                  min={constraints.angle.min}
                  max={constraints.angle.max}
                  step={constraints.angle.step}
                  value={angleDegrees}
                  onChange={(event) => setAngleDegrees(Number(event.target.value))}
                  className="w-full accent-cyan-400"
                />
                <p className="text-[0.65rem] text-slate-500">
                  Reference: {referenceParameters.angleDegrees.toFixed(1)}°
                </p>
              </div>

              <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="what-if-bond-length" className="text-xs text-slate-300">
                    Bond length
                  </label>
                  <span className="font-mono text-xs text-cyan-200">
                    {bondLength.toFixed(2)} Å
                  </span>
                </div>
                <input
                  id="what-if-bond-length"
                  type="range"
                  min={constraints.bondLength.min}
                  max={constraints.bondLength.max}
                  step={constraints.bondLength.step}
                  value={bondLength}
                  onChange={(event) => setBondLength(Number(event.target.value))}
                  className="w-full accent-cyan-400"
                />
                <p className="text-[0.65rem] text-slate-500">
                  Reference: {referenceParameters.bondLength.toFixed(2)} Å · all
                  equivalent bonds adjust together
                </p>
              </div>

              <button
                type="button"
                onClick={resetExperiment}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset geometry
              </button>
            </>
          )}

          {experimentMode === 'substitution' && (
            <>
              <div>
                <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
                  Atom substitutions
                </h3>
                {substitutions.length === 0 ? (
                  <p className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-[0.7rem] leading-relaxed text-slate-500">
                    No structural substitutions are defined for this reference.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {substitutions.map((definition) => (
                      <button
                        key={definition.id}
                        type="button"
                        onClick={() => handleSubstitution(definition.id)}
                        aria-pressed={activeSubstitution?.definitionId === definition.id}
                        className={cn(
                          'w-full rounded-lg border px-3 py-2.5 text-left transition-colors',
                          activeSubstitution?.definitionId === definition.id
                            ? 'border-cyan-400/50 bg-cyan-400/10'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900',
                        )}
                      >
                        <span className="block text-xs font-semibold text-slate-100">
                          {definition.label}
                        </span>
                        <span className="mt-0.5 block text-[0.65rem] text-slate-500">
                          {definition.replacementElement} replaces{' '}
                          {definition.expectedOriginalElement} · approximate starting
                          geometry
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {activeSubstitution && (
                <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {activeSubstitution.productName}
                    </span>
                    <Badge>{activeSubstitution.productFormula}</Badge>
                  </div>
                  <div className="space-y-1 font-mono text-[0.65rem] text-slate-400">
                    <p>Original: {formatElement(activeSubstitution.fromElement)}</p>
                    <p>
                      Replacement: {formatElement(activeSubstitution.toElement)}
                    </p>
                  </div>
                  <div>
                    <span className="block text-[0.65rem] uppercase tracking-wider text-slate-500">
                      Bond changes
                    </span>
                    {activeSubstitution.changes.map((change) => (
                      <p
                        key={change.atomId}
                        className="mt-1 text-[0.65rem] leading-relaxed text-slate-400"
                      >
                        {change.atomId}: {change.fromElement} → {change.toElement} ·{' '}
                        {change.bondIds.length} bond
                        {change.bondIds.length === 1 ? '' : 's'}
                      </p>
                    ))}
                  </div>
                  {activeSubstitution.warnings.length > 0 && (
                    <div className="rounded-md border border-amber-400/30 bg-amber-400/10 p-2">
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
                  <p className="text-[0.65rem] leading-relaxed text-slate-500">
                    {activeSubstitution.explanation}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={undoSubstitution}
                  disabled={substitutions.length === 0}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={restoreOriginal}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore original
                </button>
              </div>
            </>
          )}

          <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <h3 className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">
              Dipole visualization
            </h3>
            <label className="flex items-center justify-between gap-2 text-xs text-slate-300">
              Bond dipole arrows
              <input
                type="checkbox"
                checked={showBondDipoles}
                onChange={(event) => setShowBondDipoles(event.target.checked)}
                className="h-3.5 w-3.5 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-xs text-slate-300">
              Partial-charge labels
              <input
                type="checkbox"
                checked={showPartialChargeLabels}
                onChange={(event) =>
                  setShowPartialChargeLabels(event.target.checked)
                }
                className="h-3.5 w-3.5 accent-amber-400"
              />
            </label>
            <label className="flex items-center justify-between gap-2 text-xs text-slate-300">
              Resultant dipole
              <input
                type="checkbox"
                checked={showResultantDipole}
                onChange={(event) =>
                  setShowResultantDipole(event.target.checked)
                }
                className="h-3.5 w-3.5 accent-pink-400"
              />
            </label>
            <label className="flex items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-300">
              Synchronize viewports
              <input
                type="checkbox"
                checked={cameraSyncEnabled}
                onChange={(event) =>
                  setCameraSyncEnabled(event.target.checked)
                }
                className="h-3.5 w-3.5 accent-cyan-400"
              />
            </label>
            <p className="text-[0.65rem] leading-relaxed text-slate-500">
              Matches orbit direction and pan offset. Each viewport keeps its own
              fit distance.
            </p>
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="what-if-vector-scale"
                  className="text-xs text-slate-300"
                >
                  Vector display scale
                </label>
                <span className="font-mono text-xs text-cyan-200">
                  {vectorScale.toFixed(1)}×
                </span>
              </div>
              <input
                id="what-if-vector-scale"
                type="range"
                min={VECTOR_SCALE_LIMITS.min}
                max={VECTOR_SCALE_LIMITS.max}
                step={VECTOR_SCALE_LIMITS.step}
                value={vectorScale}
                onChange={(event) => setVectorScale(Number(event.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>

          <div>
            <p className="text-[0.65rem] text-slate-400">{modifiedMolecule.name}</p>
            <span className="block font-mono text-[0.65rem] text-slate-500">
              {modifiedMolecule.formula}
            </span>
          </div>
        </div>

        <footer className="border-t border-slate-800 p-3 text-[0.65rem] leading-relaxed text-slate-500">
          {statusMessage}
          <span className="mt-1 block">
            Drag either viewport to orbit · scroll to zoom · right-drag to pan
          </span>
        </footer>
      </section>
    </div>
  )
}
