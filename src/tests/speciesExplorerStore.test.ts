import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSpeciesExplorerStore } from '../store/slices/speciesExplorerSlice'

const originalFetch = globalThis.fetch

beforeEach(() => {
  useSpeciesExplorerStore.setState({
    query: '', results: useSpeciesExplorerStore.getState().results, selectedSpeciesId: null,
    properties: null, structure: null, explanation: null, isLoading: false, isExplanationLoading: false,
    error: null, explanationError: null, warnings: [], formationStepIndex: 0, isFormationPlaying: false,
  })
})

afterEach(() => {
  globalThis.fetch = originalFetch
  vi.restoreAllMocks()
})

describe('speciesExplorerStore', () => {
  it('searches species by query', () => {
    useSpeciesExplorerStore.getState().setQuery('ammon')
    expect(useSpeciesExplorerStore.getState().results[0]?.id).toBe('ammonium')
  })

  it('advances formation steps and clamps', () => {
    useSpeciesExplorerStore.setState({ selectedSpeciesId: 'fluoride' })
    useSpeciesExplorerStore.getState().nextFormationStep()
    expect(useSpeciesExplorerStore.getState().formationStepIndex).toBe(1)
    useSpeciesExplorerStore.getState().setFormationStep(99)
    expect(useSpeciesExplorerStore.getState().formationStepIndex).toBe(2)
  })

  it('uses fallback explanation when backend fails', async () => {
    useSpeciesExplorerStore.setState({ selectedSpeciesId: 'nitrate' })
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof globalThis.fetch
    await useSpeciesExplorerStore.getState().loadExplanation()
    const explanation = useSpeciesExplorerStore.getState().explanation
    expect(explanation?.source).toBe('fallback')
    expect(useSpeciesExplorerStore.getState().explanationError).toContain('500')
  })
})
