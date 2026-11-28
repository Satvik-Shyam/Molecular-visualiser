import type { MolecularDipole } from '../../types/dipole'
import type {
  ActiveSubstitution,
  SubstitutionDefinition,
} from '../../types/substitution'

interface SubstitutionExplanationInput {
  definition: SubstitutionDefinition
  productName: string
  productFormula: string
  dipole: MolecularDipole
  warnings: readonly string[]
}

export function getSubstitutionExplanation(
  input: SubstitutionExplanationInput,
): string {
  const base =
    `Replacing ${input.definition.expectedOriginalElement} with ` +
    `${input.definition.replacementElement} gives ${input.productName} ` +
    `(${input.productFormula}). ` +
    `The approximate geometry and relative dipole model classify this structure as ` +
    `${input.dipole.polar ? 'polar' : 'effectively nonpolar'} ` +
    `(${input.dipole.magnitude.toFixed(3)} model units).`

  if (input.warnings.length > 0) {
    return `${base} Bond-order warnings are shown for this simplified structure.`
  }

  return `${base} This is a structural substitution, not a reaction or stability prediction.`
}

export function createActiveSubstitution(
  definition: SubstitutionDefinition,
  change: ActiveSubstitution['changes'][number],
  productName: string,
  productFormula: string,
  dipole: MolecularDipole,
  warnings: readonly string[],
): ActiveSubstitution {
  return {
    definitionId: definition.id,
    targetAtomId: change.atomId,
    fromElement: change.fromElement,
    toElement: change.toElement,
    productName,
    productFormula,
    changes: [change],
    warnings,
    explanation: getSubstitutionExplanation({
      definition,
      productName,
      productFormula,
      dipole,
      warnings,
    }),
  }
}
