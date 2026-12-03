import { useEffect, useMemo } from 'react'
import { AlertCircle, Beaker, Loader2, Pause, Play, RotateCcw, Search, StepForward } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Panel } from '../ui/Panel'
import { useSpeciesExplorerStore } from '../../store/slices/speciesExplorerSlice'
import { getChemicalSpeciesById } from '../../data/chemicalSpecies/speciesRegistry'

export function ChemicalSpeciesExplorerModule() {
  const query = useSpeciesExplorerStore((s) => s.query)
  const results = useSpeciesExplorerStore((s) => s.results)
  const selectedSpeciesId = useSpeciesExplorerStore((s) => s.selectedSpeciesId)
  const properties = useSpeciesExplorerStore((s) => s.properties)
  const structure = useSpeciesExplorerStore((s) => s.structure)
  const explanation = useSpeciesExplorerStore((s) => s.explanation)
  const isLoading = useSpeciesExplorerStore((s) => s.isLoading)
  const isExplanationLoading = useSpeciesExplorerStore((s) => s.isExplanationLoading)
  const error = useSpeciesExplorerStore((s) => s.error)
  const explanationError = useSpeciesExplorerStore((s) => s.explanationError)
  const warnings = useSpeciesExplorerStore((s) => s.warnings)
  const formationStepIndex = useSpeciesExplorerStore((s) => s.formationStepIndex)
  const isFormationPlaying = useSpeciesExplorerStore((s) => s.isFormationPlaying)
  const showFormationInScene = useSpeciesExplorerStore((s) => s.showFormationInScene)
  const setQuery = useSpeciesExplorerStore((s) => s.setQuery)
  const selectSpecies = useSpeciesExplorerStore((s) => s.selectSpecies)
  const loadExplanation = useSpeciesExplorerStore((s) => s.loadExplanation)
  const nextFormationStep = useSpeciesExplorerStore((s) => s.nextFormationStep)
  const prevFormationStep = useSpeciesExplorerStore((s) => s.prevFormationStep)
  const playFormation = useSpeciesExplorerStore((s) => s.playFormation)
  const pauseFormation = useSpeciesExplorerStore((s) => s.pauseFormation)
  const resetFormation = useSpeciesExplorerStore((s) => s.resetFormation)
  const setShowFormationInScene = useSpeciesExplorerStore((s) => s.setShowFormationInScene)

  const selected = useMemo(
    () => (selectedSpeciesId ? getChemicalSpeciesById(selectedSpeciesId) : undefined),
    [selectedSpeciesId],
  )

  useEffect(() => {
    if (!isFormationPlaying || !selected) return
    const max = selected.formation.stages.length - 1
    if (formationStepIndex >= max) {
      pauseFormation()
      return
    }
    const timer = window.setTimeout(() => nextFormationStep(), 2200)
    return () => window.clearTimeout(timer)
  }, [formationStepIndex, isFormationPlaying, nextFormationStep, pauseFormation, selected])

  useEffect(() => {
    if (!selectedSpeciesId) return
    void loadExplanation()
  }, [selectedSpeciesId, loadExplanation])

  const stage = selected?.formation.stages[formationStepIndex]

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4">
      <section
        aria-label="Chemical Species Explorer"
        className="lab-floating-panel pointer-events-auto absolute bottom-3 left-3 top-3 z-10 flex w-[min(24rem,calc(100%-1.5rem))] flex-col overflow-hidden sm:bottom-4 sm:left-4 sm:top-4"
      >
        <header className="border-b border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Chemical Species Explorer</h2>
            <Badge tone="accent">PubChem + AI</Badge>
          </div>
          <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-500">
            Search ions and chemical species, inspect authoritative PubChem data, and explore a 3D structure with educational explanations.
          </p>
          <label className="mt-3 block">
            <span className="sr-only">Search chemical species</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or formula (e.g. nitrate, SO4²⁻)"
                className="w-full rounded-lg border border-slate-800 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </span>
          </label>
        </header>

        <div className="lab-scroll-area flex-1 space-y-3 p-3">
          <div className="space-y-2">
            {results.map((species) => {
              const active = species.id === selectedSpeciesId
              return (
                <button
                  key={species.id}
                  type="button"
                  onClick={() => void selectSpecies(species.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${active ? 'border-cyan-400/50 bg-cyan-400/10' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-100">{species.name}</div>
                      <div className="text-xs text-slate-500">{species.category.replace('-', ' ')}</div>
                    </div>
                    <Badge tone={species.charge < 0 ? 'warning' : 'success'}>{species.displayFormula}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{species.description}</p>
                </button>
              )
            })}
            {results.length === 0 && (
              <p className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
                No supported species match that query. Try fluoride, nitrate, sulfate, or ammonium.
              </p>
            )}
          </div>

          {selected && (
            <>
              <Panel title="Chemical information">
                {isLoading ? (
                  <div className="flex items-center gap-2 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin" />Loading PubChem data…</div>
                ) : error ? (
                  <div className="flex items-start gap-2 text-xs text-red-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>
                ) : (
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Formula</dt><dd className="text-cyan-200">{properties?.molecularFormula ?? selected.displayFormula}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Charge</dt><dd className="text-slate-200">{selected.charge > 0 ? `+${selected.charge}` : selected.charge}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Molecular weight</dt><dd className="text-slate-200">{properties?.molecularWeight != null ? `${properties.molecularWeight.toFixed(3)} g/mol` : 'N/A'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">IUPAC name</dt><dd className="text-right text-slate-200">{properties?.iupacName || selected.name}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">PubChem CID</dt><dd className="text-slate-200">{selected.pubchemCid}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Structure source</dt><dd className="text-right text-slate-200">{structure?.source ?? 'unknown'}</dd></div>
                  </dl>
                )}
                {warnings.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {warnings.map((w) => <p key={w} className="text-[0.65rem] text-amber-300">{w}</p>)}
                  </div>
                )}
                {structure?.message && <p className="mt-2 text-[0.65rem] text-slate-500">{structure.message}</p>}
                <p className="mt-2 text-[0.65rem] text-slate-600">Data source: PubChem (authoritative chemical data). AI explanations are educational summaries.</p>
              </Panel>

              <Panel title="Formation / How it forms">
                <div className="space-y-2">
                  <p className="text-xs text-slate-400">{selected.formation.summary}</p>
                  <p className="text-[0.65rem] text-amber-300/90">{selected.formation.disclaimer}</p>
                  <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">Stage {formationStepIndex + 1}/{selected.formation.stages.length}</span>
                      <Badge tone="neutral">{stage?.label}</Badge>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{stage?.explanation}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="primary" onClick={isFormationPlaying ? pauseFormation : playFormation}>
                      {isFormationPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isFormationPlaying ? 'Pause' : 'Play'}
                    </Button>
                    <Button size="sm" onClick={() => { pauseFormation(); nextFormationStep() }}><StepForward className="h-3.5 w-3.5" />Step</Button>
                    <Button size="sm" onClick={prevFormationStep}>Back</Button>
                    <Button size="sm" onClick={resetFormation}><RotateCcw className="h-3.5 w-3.5" />Reset</Button>
                    <Button size="sm" variant={showFormationInScene ? 'primary' : 'default'} onClick={() => setShowFormationInScene(!showFormationInScene)}>
                      {showFormationInScene ? 'Showing formation' : 'Show in 3D'}
                    </Button>
                  </div>
                </div>
              </Panel>

              <Panel title="Educational explanation">
                <div className="space-y-2">
                  <Button size="sm" variant="primary" onClick={() => void loadExplanation(true)} disabled={isExplanationLoading}>
                    {isExplanationLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Beaker className="h-3.5 w-3.5" />}
                    {explanation ? 'Refresh explanation' : 'Generate explanation'}
                  </Button>
                  {explanationError && <p className="text-[0.65rem] text-amber-300">DeepSeek unavailable; showing fallback. ({explanationError})</p>}
                  {explanation ? (
                    <div className="space-y-2 text-xs leading-relaxed text-slate-300">
                      <p><span className="text-slate-500">What it is: </span>{explanation.whatItIs}</p>
                      <p><span className="text-slate-500">Charge: </span>{explanation.chargeExplanation}</p>
                      <p><span className="text-slate-500">Bonding: </span>{explanation.bonding}</p>
                      <p><span className="text-slate-500">Geometry: </span>{explanation.geometry}</p>
                      <p><span className="text-slate-500">Resonance/distribution: </span>{explanation.resonanceOrDistribution}</p>
                      <p><span className="text-slate-500">Formation: </span>{explanation.formation}</p>
                      <div>
                        <span className="text-slate-500">Key facts:</span>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-400">
                          {explanation.educationalFacts.map((f) => <li key={f}>{f}</li>)}
                        </ul>
                      </div>
                      <p className="text-[0.65rem] text-slate-500">{explanation.disclaimer} Source: {explanation.source}.</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Generate an explanation for bonding, charge, geometry, and formation. If DeepSeek is unavailable, a curated fallback is shown.</p>
                  )}
                </div>
              </Panel>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
