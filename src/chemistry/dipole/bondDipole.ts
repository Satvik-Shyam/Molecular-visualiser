import type { Atom, Bond, Molecule } from '../core/molecule'
import { add, length, scale, subtract } from '../geometry/vectors'
import {
  ELECTRONEGATIVITY_SCALE,
  getElectronegativity,
} from '../../data/chemistry/electronegativity'
import {
  BOND_DIPOLE_MODEL_UNITS,
  getBondDipoleModel,
} from '../../data/chemistry/bondDipoleModel'
import type { BondDipole } from '../../types/dipole'

function requireAtom(molecule: Molecule, atomId: string): Atom {
  const atom = molecule.atoms.find((candidate) => candidate.id === atomId)

  if (!atom) {
    throw new Error(`${molecule.id} has no atom with id ${atomId}.`)
  }

  return atom
}

export function calculateBondDipole(
  molecule: Molecule,
  bond: Bond,
): BondDipole {
  const source = requireAtom(molecule, bond.sourceId)
  const target = requireAtom(molecule, bond.targetId)
  const sourceElectronegativity = getElectronegativity(source.element)
  const targetElectronegativity = getElectronegativity(target.element)
  const electronegativityDifference =
    targetElectronegativity - sourceElectronegativity
  const bondVector = subtract(target.position, source.position)
  const bondLength = length(bondVector)

  if (bondLength === 0) {
    throw new Error(`${bond.id} has zero length and no dipole direction.`)
  }

  const bondDirection = scale(bondVector, 1 / bondLength)
  const targetIsNegative = electronegativityDifference > 0
  const partialChargeDirection = targetIsNegative
    ? bondDirection
    : scale(bondDirection, -1)
  const model = getBondDipoleModel(source.element, target.element)
  const relativeStrength =
    model.coefficient * (bondLength / model.referenceLength)
  const positivePosition = targetIsNegative
    ? source.position
    : target.position
  const arrowInset = Math.min(0.22, bondLength * 0.22)
  const arrowEndDistance = Math.max(bondLength - arrowInset, arrowInset + 0.1)

  return {
    bondId: bond.id,
    sourceAtomId: source.id,
    targetAtomId: target.id,
    sourceElement: source.element,
    targetElement: target.element,
    electronegativityDifference: Math.abs(electronegativityDifference),
    bondDirection,
    lessElectronegativeAtomId: targetIsNegative ? source.id : target.id,
    lessElectronegativeElement: targetIsNegative ? source.element : target.element,
    moreElectronegativeAtomId: targetIsNegative ? target.id : source.id,
    moreElectronegativeElement: targetIsNegative ? target.element : source.element,
    partialChargeDirection,
    dipoleVector: scale(partialChargeDirection, relativeStrength),
    relativeStrength,
    modelId: `${model.id}:${ELECTRONEGATIVITY_SCALE}:${BOND_DIPOLE_MODEL_UNITS}`,
    unit: 'relative-model-units',
    arrowStart: add(positivePosition, scale(partialChargeDirection, arrowInset)),
    arrowEnd: add(positivePosition, scale(partialChargeDirection, arrowEndDistance)),
  }
}

export function calculateBondDipoles(
  molecule: Molecule,
): readonly BondDipole[] {
  return molecule.bonds.map((bond) => calculateBondDipole(molecule, bond))
}
