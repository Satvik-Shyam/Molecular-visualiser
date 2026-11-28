import { describe, expect, it } from 'vitest'
import {
  getReactionById,
  REACTIONS,
  REACTION_IDS,
} from '../data/reactions/reactions'
import {
  inventoriesMatch,
  parseChemicalFormula,
  parseReactionEquation,
  validateReaction,
} from '../chemistry/reactions/reactionValidation'

describe('reaction datasets', () => {
  it('provides the three predefined balanced reactions', () => {
    expect(REACTION_IDS).toEqual([
      'hydrogen-chlorine',
      'hydrogen-oxygen',
      'methane-oxygen',
    ])
    expect(getReactionById('methane-oxygen')?.equation).toBe(
      'CH₄ + 2O₂ → CO₂ + 2H₂O',
    )
  })

  it.each(REACTIONS)('validates $id', (reaction) => {
    const result = validateReaction(reaction)

    expect(result.issues).toEqual([])
    expect(result.valid).toBe(true)
    expect(inventoriesMatch(result.reactantInventory, result.productInventory)).toBe(
      true,
    )
  })

  it('parses molecular formulas and equations with unicode subscripts', () => {
    expect(parseChemicalFormula('CH₄')).toEqual({ C: 1, H: 4 })
    expect(parseChemicalFormula('H₂O')).toEqual({ H: 2, O: 1 })

    const equation = parseReactionEquation('CH₄ + 2O₂ → CO₂ + 2H₂O')

    expect(inventoriesMatch(equation.reactants, equation.products)).toBe(true)
  })

  it('detects an unbalanced equation', () => {
    const reaction = REACTIONS[0]
    const invalid = { ...reaction, equation: 'H₂ + Cl₂ → HCl' }
    const result = validateReaction(invalid)

    expect(result.valid).toBe(false)
    expect(result.issues.some((issue) => issue.code === 'not-balanced')).toBe(
      true,
    )
  })

  it('detects bond changes that reference the wrong side of the reaction', () => {
    const reaction = REACTIONS[0]
    const invalid = {
      ...reaction,
      bondEvents: reaction.bondEvents.map((event, index) =>
        index === 0
          ? {
              ...event,
              bondId: 'hcl-product-a-hydrogen-chloride-bond-1',
            }
          : event,
      ),
    }

    expect(
      validateReaction(invalid).issues.some(
        (issue) => issue.code === 'bond-event',
      ),
    ).toBe(true)
  })

  it('detects duplicate atom mappings', () => {
    const reaction = REACTIONS[0]
    const invalid = {
      ...reaction,
      atoms: [...reaction.atoms, { ...reaction.atoms[0] }],
    }

    expect(
      validateReaction(invalid).issues.some(
        (issue) => issue.code === 'duplicate-atom',
      ),
    ).toBe(true)
  })

  it('preserves atom identity from reactants to products', () => {
    REACTIONS.forEach((reaction) => {
      const ids = reaction.atoms.map((atom) => atom.id)
      const reactantIds = reaction.reactants
        .flatMap((molecule) => molecule.atomIds)
        .sort()
      const productIds = reaction.products
        .flatMap((molecule) => molecule.atomIds)
        .sort()

      expect(new Set(ids).size).toBe(ids.length)
      expect(reactantIds).toEqual(productIds)
      expect([...reactantIds].sort()).toEqual([...ids].sort())
    })
  })
})
