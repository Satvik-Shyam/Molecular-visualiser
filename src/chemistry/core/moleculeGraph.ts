import type { Atom, Bond, BondOrder, Molecule, Vec3 } from './molecule'

export type BondCheckReason = 'self' | 'missing' | 'duplicate'

export interface BondCheck {
  ok: boolean
  reason?: BondCheckReason
}

export function createEmptyMolecule(): Molecule {
  return {
    id: 'builder-molecule',
    name: 'Untitled molecule',
    formula: '',
    molecularWeight: 0,
    atoms: [],
    bonds: [],
  }
}

export function resetMolecule(): Molecule {
  return createEmptyMolecule()
}

export function addAtom(molecule: Molecule, atom: Atom): Molecule {
  if (molecule.atoms.some((existing) => existing.id === atom.id)) {
    throw new Error(`Atom id ${atom.id} already exists.`)
  }

  return { ...molecule, atoms: [...molecule.atoms, atom] }
}

export function deleteAtom(molecule: Molecule, atomId: string): Molecule {
  return {
    ...molecule,
    atoms: molecule.atoms.filter((atom) => atom.id !== atomId),
    bonds: molecule.bonds.filter(
      (bond) => bond.sourceId !== atomId && bond.targetId !== atomId,
    ),
  }
}

export function moveAtom(
  molecule: Molecule,
  atomId: string,
  position: Vec3,
): Molecule {
  if (!molecule.atoms.some((atom) => atom.id === atomId)) {
    throw new Error(`Atom id ${atomId} does not exist.`)
  }

  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) =>
      atom.id === atomId ? { ...atom, position: { ...position } } : atom,
    ),
  }
}

export function findBondBetween(
  molecule: Molecule,
  firstAtomId: string,
  secondAtomId: string,
): Bond | undefined {
  return molecule.bonds.find(
    (bond) =>
      (bond.sourceId === firstAtomId && bond.targetId === secondAtomId) ||
      (bond.sourceId === secondAtomId && bond.targetId === firstAtomId),
  )
}

export function canCreateBond(
  molecule: Molecule,
  sourceId: string,
  targetId: string,
): BondCheck {
  if (sourceId === targetId) {
    return { ok: false, reason: 'self' }
  }

  const atomIds = new Set(molecule.atoms.map((atom) => atom.id))
  if (!atomIds.has(sourceId) || !atomIds.has(targetId)) {
    return { ok: false, reason: 'missing' }
  }

  if (findBondBetween(molecule, sourceId, targetId)) {
    return { ok: false, reason: 'duplicate' }
  }

  return { ok: true }
}

export function addBond(molecule: Molecule, bond: Bond): Molecule {
  const check = canCreateBond(molecule, bond.sourceId, bond.targetId)

  if (!check.ok) {
    throw new Error(`Cannot create bond: ${check.reason ?? 'invalid'}.`)
  }

  return { ...molecule, bonds: [...molecule.bonds, bond] }
}

export function deleteBond(molecule: Molecule, bondId: string): Molecule {
  return {
    ...molecule,
    bonds: molecule.bonds.filter((bond) => bond.id !== bondId),
  }
}

export function updateBondOrder(
  molecule: Molecule,
  bondId: string,
  order: BondOrder,
): Molecule {
  return {
    ...molecule,
    bonds: molecule.bonds.map((bond) =>
      bond.id === bondId ? { ...bond, order } : bond,
    ),
  }
}

export function getConnectedBonds(molecule: Molecule, atomId: string): Bond[] {
  return molecule.bonds.filter(
    (bond) => bond.sourceId === atomId || bond.targetId === atomId,
  )
}

const PLACEMENT_OFFSETS: readonly Vec3[] = [
  { x: 0, y: 0, z: 0 },
  { x: 1.2, y: 0, z: 0 },
  { x: -1.2, y: 0, z: 0 },
  { x: 0, y: 0, z: 1.2 },
  { x: 0, y: 0, z: -1.2 },
  { x: 0.9, y: 0, z: 0.9 },
  { x: -0.9, y: 0, z: 0.9 },
  { x: 0.9, y: 0, z: -0.9 },
  { x: -0.9, y: 0, z: -0.9 },
]

function distance(first: Vec3, second: Vec3): number {
  return Math.sqrt(
    (first.x - second.x) ** 2 +
      (first.y - second.y) ** 2 +
      (first.z - second.z) ** 2,
  )
}

export function getPlacementPosition(
  molecule: Molecule,
  requested: Vec3,
  minimumDistance = 1.1,
): Vec3 {
  const candidates = PLACEMENT_OFFSETS.map((offset) => ({
    x: requested.x + offset.x,
    y: requested.y + offset.y,
    z: requested.z + offset.z,
  }))

  const openPosition = candidates.find((candidate) =>
    molecule.atoms.every((atom) => distance(candidate, atom.position) >= minimumDistance),
  )

  return openPosition ?? { ...requested }
}
