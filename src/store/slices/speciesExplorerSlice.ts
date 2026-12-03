import { create } from 'zustand'
import { getChemicalSpeciesById } from '../../data/chemicalSpecies/speciesRegistry'
import { loadSpecies, searchSpecies } from '../../services/speciesService'
import type {
  ChemicalSpeciesReference,
  PubChemSpeciesProperties,
  SpeciesExplanation,
  SpeciesStructureResult,
} from '../../types/chemicalSpecies'

interface SpeciesExplorerState {
  query: string
  results: readonly ChemicalSpeciesReference[]
  selectedSpeciesId: string | null
  properties: PubChemSpeciesProperties | null
  structure: SpeciesStructureResult | null
  explanation: SpeciesExplanation | null
  isLoading: boolean
  isExplanationLoading: boolean
  error: string | null
  explanationError: string | null
  warnings: readonly string[]
  formationStepIndex: number
  isFormationPlaying: boolean
  showFormationInScene: boolean
  setQuery: (query: string) => void
  selectSpecies: (id: string) => Promise<void>
  loadExplanation: (force?: boolean) => Promise<void>
  setFormationStep: (index: number) => void
  nextFormationStep: () => void
  prevFormationStep: () => void
  playFormation: () => void
  pauseFormation: () => void
  resetFormation: () => void
  setShowFormationInScene: (show: boolean) => void
}

let activeController: AbortController | null = null

function fallbackExplanation(ref: ChemicalSpeciesReference): SpeciesExplanation {
  return {
    whatItIs: `${ref.name} (${ref.displayFormula}) is a ${ref.category.replace('-', ' ')} with charge ${ref.charge > 0 ? '+' : ''}${ref.charge}.`,
    chargeExplanation: ref.charge < 0
      ? `It carries a ${Math.abs(ref.charge)}− charge because it has ${Math.abs(ref.charge)} more electron(s) than protons in its overall structure.`
      : `It carries a ${ref.charge}+ charge because it has ${ref.charge} fewer electron(s) than protons in its overall structure.`,
    bonding: 'Bonding details unavailable from the explanation service. See the structural visualization and species notes.',
    geometry: 'Geometry details unavailable from the explanation service.',
    resonanceOrDistribution: ref.category === 'polyatomic-ion'
      ? 'Charge/resonance distribution may be delocalized; consult the curated notes and PubChem structure.'
      : 'Not applicable or limited for this species type.',
    formation: ref.formation.summary,
    educationalFacts: [...ref.educationalNotes, ref.description],
    source: 'fallback',
    disclaimer: 'Educational summary. Verify with authoritative chemistry references for critical use.',
  }
}

export const useSpeciesExplorerStore = create<SpeciesExplorerState>((set, get) => ({
  query: '',
  results: searchSpecies(''),
  selectedSpeciesId: null,
  properties: null,
  structure: null,
  explanation: null,
  isLoading: false,
  isExplanationLoading: false,
  error: null,
  explanationError: null,
  warnings: [],
  formationStepIndex: 0,
  isFormationPlaying: false,
  showFormationInScene: false,

  setQuery: (query) => set({ query, results: searchSpecies(query) }),

  selectSpecies: async (id) => {
    if (activeController) activeController.abort()
    const controller = new AbortController()
    activeController = controller

    set({
      selectedSpeciesId: id,
      isLoading: true,
      error: null,
      explanation: null,
      explanationError: null,
      warnings: [],
      formationStepIndex: 0,
      isFormationPlaying: false,
      showFormationInScene: false,
    })

    try {
      const result = await loadSpecies(id, controller.signal)
      if (controller.signal.aborted) return
      set({
        properties: result.properties,
        structure: result.structure,
        warnings: result.warnings,
        isLoading: false,
      })
    } catch (err) {
      if (controller.signal.aborted) return
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to load species.',
      })
    }
  },

  loadExplanation: async (force = false) => {
    const { selectedSpeciesId, properties, structure, explanation, isExplanationLoading } = get()
    if (!selectedSpeciesId || isExplanationLoading || (!force && explanation)) return
    const ref = getChemicalSpeciesById(selectedSpeciesId)
    if (!ref) return

    set({ isExplanationLoading: true, explanationError: null })
    try {
      const res = await fetch('/api/explain-species', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: ref.name,
          formula: ref.displayFormula,
          charge: ref.charge,
          category: ref.category,
          pubchem: properties,
          hasStructure: Boolean(structure?.molecule),
        }),
      })
      if (!res.ok) {
        throw new Error(`Explanation request failed (${res.status})`)
      }
      const data = (await res.json()) as SpeciesExplanation
      set({ explanation: { ...data, source: 'deepseek' }, isExplanationLoading: false })
    } catch (err) {
      set({
        explanation: fallbackExplanation(ref),
        explanationError: err instanceof Error ? err.message : 'Explanation unavailable.',
        isExplanationLoading: false,
      })
    }
  },

  setFormationStep: (index) => set((state) => {
    const ref = getChemicalSpeciesById(state.selectedSpeciesId ?? '')
    const max = Math.max(0, (ref?.formation.stages.length ?? 1) - 1)
    return { formationStepIndex: Math.min(max, Math.max(0, index)) }
  }),
  nextFormationStep: () => set((state) => {
    const ref = getChemicalSpeciesById(state.selectedSpeciesId ?? '')
    const max = Math.max(0, (ref?.formation.stages.length ?? 1) - 1)
    const next = Math.min(max, state.formationStepIndex + 1)
    return { formationStepIndex: next, isFormationPlaying: next >= max ? false : state.isFormationPlaying, showFormationInScene: true }
  }),
  prevFormationStep: () => set((state) => ({ formationStepIndex: Math.max(0, state.formationStepIndex - 1), showFormationInScene: true })),
  playFormation: () => set({ isFormationPlaying: true, showFormationInScene: true }),
  pauseFormation: () => set({ isFormationPlaying: false }),
  resetFormation: () => set({ formationStepIndex: 0, isFormationPlaying: false, showFormationInScene: true }),
  setShowFormationInScene: (show) => set({ showFormationInScene: show }),
}))
