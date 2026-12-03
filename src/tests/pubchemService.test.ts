import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPubChemProperties } from '../services/pubchemService'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
  vi.restoreAllMocks()
})

describe('pubchemService', () => {
  it('parses property responses', async () => {
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ PropertyTable: { Properties: [{ CID: 943, MolecularFormula: 'NO3-', MolecularWeight: '62.005', IUPACName: 'nitrate', Charge: -1, ConnectivitySMILES: '[N+](=O)([O-])[O-]' }] } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ InformationList: { Information: [{ Synonym: ['nitrate', 'nitrate ion'] }] } }),
      }) as unknown as typeof globalThis.fetch

    const props = await fetchPubChemProperties(943)
    expect(props.cid).toBe(943)
    expect(props.molecularFormula).toBe('NO3-')
    expect(props.charge).toBe(-1)
    expect(props.synonyms).toContain('nitrate')
  })

  it('throws on non-ok response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof globalThis.fetch
    await expect(fetchPubChemProperties(1)).rejects.toThrow(/PubChem request failed/)
  })
})
