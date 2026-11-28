import type { SubstitutionDefinition, SubstitutionId } from '../../types/substitution'

export const SUBSTITUTION_DEFINITIONS: Record<
  SubstitutionId,
  SubstitutionDefinition
> = {
  'methane-to-chloromethane': {
    id: 'methane-to-chloromethane',
    label: 'CH₄ → CH₃Cl',
    sourceMoleculeId: 'methane',
    targetRole: 'radial',
    targetIndex: 3,
    expectedOriginalElement: 'H',
    replacementElement: 'Cl',
    productName: 'Chloromethane (model)',
    formulaOrder: ['C', 'H', 'Cl'],
    bondAngleDegrees: 109.5,
    bondLength: 1.78,
    referenceNote:
      'Idealized tetrahedral starting geometry: one C–Cl bond near 1.78 Å and three C–H bonds near 1.09 Å.',
    description:
      'Chloromethane keeps a tetrahedral arrangement around carbon. One C–H bond is replaced by a more polar C–Cl bond.',
  },
  'water-to-hydrogen-sulfide': {
    id: 'water-to-hydrogen-sulfide',
    label: 'H₂O → H₂S',
    sourceMoleculeId: 'water',
    targetRole: 'central',
    targetIndex: 0,
    expectedOriginalElement: 'O',
    replacementElement: 'S',
    productName: 'Hydrogen sulfide (model)',
    formulaOrder: ['H', 'S'],
    bondAngleDegrees: 92.1,
    bondLength: 1.34,
    referenceNote:
      'Idealized bent starting geometry: H–S–H near 92.1° and S–H bonds near 1.34 Å.',
    description:
      'Hydrogen sulfide keeps a bent arrangement around sulfur, with a smaller H–S–H angle and longer bonds than the water reference.',
  },
  'ammonia-to-phosphine': {
    id: 'ammonia-to-phosphine',
    label: 'NH₃ → PH₃',
    sourceMoleculeId: 'ammonia',
    targetRole: 'central',
    targetIndex: 0,
    expectedOriginalElement: 'N',
    replacementElement: 'P',
    productName: 'Phosphine (model)',
    formulaOrder: ['P', 'H'],
    bondAngleDegrees: 93.5,
    bondLength: 1.42,
    referenceNote:
      'Idealized trigonal-pyramidal starting geometry: H–P–H near 93.5° and P–H bonds near 1.42 Å.',
    description:
      'Phosphine keeps a trigonal-pyramidal arrangement around phosphorus. The simplified P–H bond model gives only a small calculated resultant.',
  },
}

export function getSubstitutionDefinitionsForMolecule(
  moleculeId: string,
): readonly SubstitutionDefinition[] {
  return Object.values(SUBSTITUTION_DEFINITIONS).filter(
    (definition) => definition.sourceMoleculeId === moleculeId,
  )
}
