import type {
  Atom,
  BondOrder,
  ElementSymbol,
  Molecule,
  Vec3,
} from '../../chemistry/core/molecule'
import { calculateMolecularWeight } from '../../chemistry/core/moleculeProperties'
import { add } from '../../chemistry/geometry/vectors'

export function createDiatomicMolecule(
  id: string,
  name: string,
  formula: string,
  element: ElementSymbol,
  bondLength: number,
  order: BondOrder,
): Molecule {
  const atoms: Atom[] = [
    { id: `${id}-1`, element, position: { x: -bondLength / 2, y: 0, z: 0 } },
    { id: `${id}-2`, element, position: { x: bondLength / 2, y: 0, z: 0 } },
  ]

  return {
    id,
    name,
    formula,
    molecularWeight: calculateMolecularWeight(atoms),
    atoms,
    bonds: [
      {
        id: `${id}-bond`,
        sourceId: atoms[0].id,
        targetId: atoms[1].id,
        order,
      },
    ],
  }
}

export const reactionHydrogen = createDiatomicMolecule(
  'reaction-hydrogen',
  'Hydrogen',
  'H₂',
  'H',
  0.74,
  'single',
)

export const reactionChlorine = createDiatomicMolecule(
  'reaction-chlorine',
  'Chlorine',
  'Cl₂',
  'Cl',
  1.99,
  'single',
)

export const reactionOxygen = createDiatomicMolecule(
  'reaction-oxygen',
  'Oxygen',
  'O₂',
  'O',
  1.21,
  'double',
)

export function remapAtomIds(
  molecule: Molecule,
  idMap: Readonly<Record<string, string>>,
): Molecule {
  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) => ({
      ...atom,
      id: idMap[atom.id] ?? atom.id,
    })),
    bonds: molecule.bonds.map((bond) => ({
      ...bond,
      sourceId: idMap[bond.sourceId] ?? bond.sourceId,
      targetId: idMap[bond.targetId] ?? bond.targetId,
    })),
  }
}

export function placeReactionMolecule(
  template: Molecule,
  prefix: string,
  offset: Vec3,
): Molecule {
  return {
    ...template,
    id: prefix,
    atoms: template.atoms.map((atom) => ({
      id: `${prefix}-${atom.id}`,
      element: atom.element,
      position: add(atom.position, offset),
    })),
    bonds: template.bonds.map((bond) => ({
      id: `${prefix}-${bond.id}`,
      sourceId: `${prefix}-${bond.sourceId}`,
      targetId: `${prefix}-${bond.targetId}`,
      order: bond.order,
    })),
  }
}
