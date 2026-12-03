import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadSpecies } from '../services/speciesService'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
  vi.restoreAllMocks()
})

describe('speciesService', () => {
  it('returns monatomic fallback structure when PubChem 3D/2D unavailable', async () => {
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ PropertyTable: { Properties: [{ CID: 28179, MolecularFormula: 'F-', MolecularWeight: '18.99840316', IUPACName: 'fluoride', Charge: -1, ConnectivitySMILES: '[F-]' }] } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ InformationList: { Information: [{ Synonym: ['fluoride'] }] } }) })
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({ ok: false, status: 404 }) as unknown as typeof globalThis.fetch

    const result = await loadSpecies('fluoride')
    expect(result.reference.id).toBe('fluoride')
    expect(result.structure.molecule).not.toBeNull()
    expect(result.structure.molecule?.atoms).toHaveLength(1)
    expect(result.structure.molecule?.bonds).toHaveLength(0)
  })
})
