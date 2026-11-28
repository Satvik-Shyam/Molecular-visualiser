import { ELEMENTS } from '../elements/elementData'
import type { Atom, Bond, ElementSymbol, Molecule, Vec3 } from '../core/molecule'

const CENTRAL_PRIORITY: Record<ElementSymbol, number> = {
  C: 60,
  N: 50,
  B: 45,
  O: 40,
  S: 35,
  P: 30,
  F: 10,
  Cl: 10,
  Br: 10,
  I: 10,
  H: 0,
}

const LINEAR_DIRECTIONS: readonly Vec3[] = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
]

const BENT_HALF_ANGLE = (104.5 / 2) * (Math.PI / 180)

const BENT_DIRECTIONS: readonly Vec3[] = [
  { x: Math.sin(BENT_HALF_ANGLE), y: 0, z: Math.cos(BENT_HALF_ANGLE) },
  { x: -Math.sin(BENT_HALF_ANGLE), y: 0, z: Math.cos(BENT_HALF_ANGLE) },
]

const TRIGONAL_PYRAMIDAL_DIRECTIONS: readonly Vec3[] = [
  { x: 0, y: 1, z: 0 },
  { x: 0.943, y: -0.333, z: 0 },
  { x: -0.471, y: -0.333, z: 0.816 },
].map(normalize)

const TETRAHEDRAL_DIRECTIONS: readonly Vec3[] = [
  { x: 1, y: 1, z: 1 },
  { x: -1, y: -1, z: 1 },
  { x: -1, y: 1, z: -1 },
  { x: 1, y: -1, z: -1 },
].map(normalize)

function normalize(vector: Vec3): Vec3 {
  const magnitude = Math.sqrt(vector.x ** 2 + vector.y ** 2 + vector.z ** 2)

  if (magnitude === 0) {
    return { x: 1, y: 0, z: 0 }
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
    z: vector.z / magnitude,
  }
}

function scale(vector: Vec3, factor: number): Vec3 {
  return {
    x: vector.x * factor,
    y: vector.y * factor,
    z: vector.z * factor,
  }
}

function getCircularDirections(count: number): Vec3[] {
  if (count <= 0) {
    return []
  }

  if (count === 1) {
    return [{ x: 1, y: 0, z: 0 }]
  }

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2

    return {
      x: Math.cos(angle),
      y: 0,
      z: Math.sin(angle),
    }
  })
}

function getBondLength(central: Atom, neighbor: Atom, bond?: Bond): number {
  const base =
    ELEMENTS[central.element].ballAndStickRadius +
    ELEMENTS[neighbor.element].ballAndStickRadius +
    0.5

  if (bond?.order === 'double') {
    return base * 0.92
  }

  if (bond?.order === 'triple') {
    return base * 0.86
  }

  return base
}

function getBondedAtoms(
  molecule: Molecule,
  central: Atom,
  atomById: Map<string, Atom>,
): { atoms: Atom[]; bondByAtomId: Map<string, Bond> } {
  const atoms: Atom[] = []
  const bondByAtomId = new Map<string, Bond>()

  for (const bond of molecule.bonds) {
    if (bond.sourceId !== central.id && bond.targetId !== central.id) {
      continue
    }

    const neighborId = bond.sourceId === central.id ? bond.targetId : bond.sourceId
    const neighbor = atomById.get(neighborId)

    if (neighbor) {
      atoms.push(neighbor)
      bondByAtomId.set(neighborId, bond)
    }
  }

  return { atoms, bondByAtomId }
}

function getArrangementDirections(
  central: Atom,
  neighbors: readonly Atom[],
  bondByAtomId: Map<string, Bond>,
): readonly Vec3[] {
  if (neighbors.length === 1) {
    return LINEAR_DIRECTIONS.slice(0, 1)
  }

  if (neighbors.length === 2) {
    const isLinear =
      central.element === 'C' &&
      neighbors.every((neighbor) => neighbor.element === 'O') &&
      neighbors.every(
        (neighbor) => bondByAtomId.get(neighbor.id)?.order === 'double',
      )

    return isLinear ? LINEAR_DIRECTIONS : BENT_DIRECTIONS
  }

  if (neighbors.length === 3 && central.element === 'N') {
    return TRIGONAL_PYRAMIDAL_DIRECTIONS
  }

  if (neighbors.length === 4 && central.element === 'C') {
    return TETRAHEDRAL_DIRECTIONS
  }

  return getCircularDirections(neighbors.length)
}

export function arrangeMolecule(molecule: Molecule): Molecule {
  if (molecule.atoms.length === 0) {
    return molecule
  }

  const atomById = new Map(molecule.atoms.map((atom) => [atom.id, atom]))
  const degreeById = new Map<string, number>()

  for (const bond of molecule.bonds) {
    degreeById.set(bond.sourceId, (degreeById.get(bond.sourceId) ?? 0) + 1)
    degreeById.set(bond.targetId, (degreeById.get(bond.targetId) ?? 0) + 1)
  }

  let central = molecule.atoms[0]
  let bestScore = -Infinity

  for (const atom of molecule.atoms) {
    const score = (degreeById.get(atom.id) ?? 0) * 10 + CENTRAL_PRIORITY[atom.element]

    if (score > bestScore) {
      central = atom
      bestScore = score
    }
  }

  const { atoms: neighbors, bondByAtomId } = getBondedAtoms(
    molecule,
    central,
    atomById,
  )
  const directions = getArrangementDirections(central, neighbors, bondByAtomId)
  const positionById = new Map<string, Vec3>([[central.id, { x: 0, y: 0, z: 0 }]])

  neighbors.forEach((neighbor, index) => {
    const direction = directions[index] ?? getCircularDirections(neighbors.length)[index]
    const bond = bondByAtomId.get(neighbor.id)
    const length = getBondLength(central, neighbor, bond)

    if (direction) {
      positionById.set(neighbor.id, scale(direction, length))
    }
  })

  const placedIds = new Set([central.id, ...neighbors.map((neighbor) => neighbor.id)])
  const unbondedAtoms = molecule.atoms.filter((atom) => !placedIds.has(atom.id))
  const unbondedDirections = getCircularDirections(unbondedAtoms.length)

  unbondedAtoms.forEach((atom, index) => {
    const direction = unbondedDirections[index]
    const radius = 2.5 + Math.floor(index / 8) * 0.7

    if (direction) {
      positionById.set(atom.id, scale(direction, radius))
    }
  })

  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) => ({
      ...atom,
      position: positionById.get(atom.id) ?? { x: 0, y: 0, z: 0 },
    })),
  }
}
