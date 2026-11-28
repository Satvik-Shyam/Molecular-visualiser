import type {
  Atom,
  ElementSymbol,
} from '../core/molecule'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import { ELEMENT_LIST } from '../elements/elementData'
import { calculateMolecularWeight } from '../core/moleculeProperties'
import { getConnectedBonds } from '../core/moleculeGraph'
import { add, length, scale, subtract } from '../geometry/vectors'
import { applyWhatIfGeometry } from '../geometry/whatIfGeometry'
import { calculateMolecularDipole } from '../dipole/molecularDipole'
import { validateValence } from '../validation/valence'
import { SUBSTITUTION_DEFINITIONS } from '../../data/chemistry/substitutions'
import type {
  ActiveSubstitution,
  SubstitutionDefinition,
  SubstitutionId,
} from '../../types/substitution'
import {
  createActiveSubstitution,
  getSubstitutionExplanation,
} from './substitutionExplanations'

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'] as const

function requireAtom(molecule: LibraryMolecule, atomId: string): Atom {
  const atom = molecule.atoms.find((candidate) => candidate.id === atomId)

  if (!atom) {
    throw new Error(`${molecule.id} has no atom with id ${atomId}.`)
  }

  return atom
}

function toSubscript(value: number): string {
  return String(value)
    .split('')
    .map((digit) => SUBSCRIPT_DIGITS[Number(digit)] ?? digit)
    .join('')
}

function buildFormula(
  atoms: readonly Atom[],
  order: readonly ElementSymbol[],
): string {
  const counts = new Map<ElementSymbol, number>()

  atoms.forEach((atom) => {
    counts.set(atom.element, (counts.get(atom.element) ?? 0) + 1)
  })

  const orderedElements = [
    ...order,
    ...ELEMENT_LIST.map((element) => element.symbol).filter(
      (symbol) => !order.includes(symbol),
    ),
  ]

  return orderedElements
    .map((element) => {
      const count = counts.get(element) ?? 0

      if (count === 0) {
        return ''
      }

      return `${element}${count === 1 ? '' : toSubscript(count)}`
    })
    .join('')
}

function getGeometryIds(
  molecule: LibraryMolecule,
): { centralId: string; radialIds: readonly string[] } {
  const centralId = molecule.geometry.bondLengths[0]?.atomIds[0]
  const centralIds = new Set(
    molecule.geometry.bondLengths.map((reference) => reference.atomIds[0]),
  )

  if (!centralId || centralIds.size !== 1) {
    throw new Error(`${molecule.id} does not have one shared central atom.`)
  }

  return {
    centralId,
    radialIds: molecule.geometry.bondLengths.map(
      (reference) => reference.atomIds[1],
    ),
  }
}

function createReplacedMolecule(
  molecule: LibraryMolecule,
  definition: SubstitutionDefinition,
  targetAtomId: string,
): LibraryMolecule {
  const atoms = molecule.atoms.map((atom) =>
    atom.id === targetAtomId
      ? { ...atom, element: definition.replacementElement }
      : atom,
  )
  const formula = buildFormula(atoms, definition.formulaOrder)
  const elementOf = (atomId: string) => requireAtom({ ...molecule, atoms }, atomId).element

  return {
    ...molecule,
    id: `${molecule.id}-${definition.id}`,
    name: definition.productName,
    formula,
    molecularWeight: calculateMolecularWeight(atoms),
    atoms,
    geometry: {
      ...molecule.geometry,
      bondLengths: molecule.geometry.bondLengths.map((reference) => ({
        ...reference,
        label: `${elementOf(reference.atomIds[0])}–${elementOf(reference.atomIds[1])}`,
      })),
      bondAngles: molecule.geometry.bondAngles.map((reference) => ({
        ...reference,
        label: reference.atomIds
          .map((atomId) => elementOf(atomId))
          .join('–'),
      })),
      referenceNote: definition.referenceNote,
    },
    properties: {
      ...molecule.properties,
      description: definition.description,
    },
  }
}

function applyTargetGeometry(
  molecule: LibraryMolecule,
  definition: SubstitutionDefinition,
  targetAtomId: string,
): LibraryMolecule {
  if (definition.targetRole === 'central') {
    return applyWhatIfGeometry(molecule, definition.sourceMoleculeId, {
      angleDegrees: definition.bondAngleDegrees,
      bondLength: definition.bondLength,
    })
  }

  const { centralId } = getGeometryIds(molecule)
  const centralAtom = requireAtom(molecule, centralId)
  const targetAtom = requireAtom(molecule, targetAtomId)
  const direction = subtract(targetAtom.position, centralAtom.position)
  const currentLength = length(direction)

  if (currentLength === 0) {
    throw new Error(`${targetAtomId} has zero length and cannot be repositioned.`)
  }

  const position = add(
    centralAtom.position,
    scale(direction, definition.bondLength / currentLength),
  )

  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) =>
      atom.id === targetAtomId ? { ...atom, position } : atom,
    ),
    geometry: {
      ...molecule.geometry,
      bondLengths: molecule.geometry.bondLengths.map((reference) =>
        reference.atomIds[0] === centralId && reference.atomIds[1] === targetAtomId
          ? { ...reference, length: definition.bondLength }
          : reference,
      ),
    },
  }
}

export interface AtomSubstitutionResult {
  molecule: LibraryMolecule
  dipole: ReturnType<typeof calculateMolecularDipole>
  activeSubstitution: ActiveSubstitution
}

export function applyAtomSubstitution(
  reference: LibraryMolecule,
  substitutionId: SubstitutionId,
): AtomSubstitutionResult {
  const definition = SUBSTITUTION_DEFINITIONS[substitutionId]

  if (reference.id !== definition.sourceMoleculeId) {
    throw new Error(
      `${substitutionId} requires ${definition.sourceMoleculeId}, received ${reference.id}.`,
    )
  }

  const { centralId, radialIds } = getGeometryIds(reference)
  const targetAtomId =
    definition.targetRole === 'central'
      ? centralId
      : radialIds[definition.targetIndex]

  if (!targetAtomId) {
    throw new Error(`${substitutionId} has no target atom in ${reference.id}.`)
  }

  const targetAtom = requireAtom(reference, targetAtomId)

  if (targetAtom.element !== definition.expectedOriginalElement) {
    throw new Error(
      `${targetAtomId} must be ${definition.expectedOriginalElement} for ${substitutionId}.`,
    )
  }

  const replaced = createReplacedMolecule(reference, definition, targetAtomId)
  const substituted = applyTargetGeometry(replaced, definition, targetAtomId)
  const bondIds = getConnectedBonds(substituted, targetAtomId).map((bond) => bond.id)
  const dipole = calculateMolecularDipole(substituted)
  const warnings = validateValence(substituted).map((warning) =>
    warning.note
      ? `${warning.message} ${warning.note}`
      : warning.message,
  )
  const activeSubstitution = createActiveSubstitution(
    definition,
    {
      atomId: targetAtomId,
      fromElement: targetAtom.element,
      toElement: definition.replacementElement,
      bondIds,
    },
    substituted.name,
    substituted.formula,
    dipole,
    warnings,
  )

  return {
    molecule: {
      ...substituted,
      properties: {
        ...substituted.properties,
        polarity: {
          classification: dipole.polar ? 'polar' : 'nonpolar',
          basis: 'reference',
          note: getSubstitutionExplanation({
            definition,
            productName: substituted.name,
            productFormula: substituted.formula,
            dipole,
            warnings,
          }),
        },
      },
    },
    dipole,
    activeSubstitution,
  }
}
