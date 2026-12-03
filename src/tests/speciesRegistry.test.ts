import { describe, expect, it } from 'vitest'
import { CHEMICAL_SPECIES_REGISTRY, searchChemicalSpecies } from '../data/chemicalSpecies/speciesRegistry'

describe('chemical species registry', () => {
  it('contains the 9 initial supported species', () => {
    expect(CHEMICAL_SPECIES_REGISTRY).toHaveLength(9)
    expect(CHEMICAL_SPECIES_REGISTRY.map((s) => s.id)).toEqual([
      'fluoride', 'chloride', 'nitrate', 'nitrite', 'sulphate', 'phosphate', 'carbonate', 'ammonium', 'hydroxide',
    ])
  })

  it('searches by name, formula, and alias', () => {
    expect(searchChemicalSpecies('nitrate')[0]?.id).toBe('nitrate')
    expect(searchChemicalSpecies('SO4')[0]?.id).toBe('sulphate')
    expect(searchChemicalSpecies('azanium')[0]?.id).toBe('ammonium')
  })

  it('has formation stages for every species', () => {
    for (const species of CHEMICAL_SPECIES_REGISTRY) {
      expect(species.formation.stages.length).toBeGreaterThanOrEqual(3)
      for (const stage of species.formation.stages) {
        expect(stage.molecule.atoms.length).toBeGreaterThan(0)
      }
    }
  })
})
