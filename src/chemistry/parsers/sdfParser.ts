import type { Atom, Bond, BondOrder, ElementSymbol, Molecule } from '../core/molecule'
import { calculateMolecularWeight } from '../core/moleculeProperties'

const SUPPORTED_ELEMENTS = new Set<ElementSymbol>([
  'H', 'B', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Br', 'I',
])

function toBondOrder(order: number): BondOrder | null {
  if (order === 1) return 'single'
  if (order === 2) return 'double'
  if (order === 3) return 'triple'
  if (order === 4) return 'aromatic'
  return null
}

function parseElement(symbol: string): ElementSymbol | null {
  const normalized = symbol.trim()
  if (SUPPORTED_ELEMENTS.has(normalized as ElementSymbol)) {
    return normalized as ElementSymbol
  }
  return null
}

function centerPositions(atoms: Atom[]): Atom[] {
  if (atoms.length === 0) return atoms
  const center = atoms.reduce(
    (acc, atom) => ({
      x: acc.x + atom.position.x / atoms.length,
      y: acc.y + atom.position.y / atoms.length,
      z: acc.z + atom.position.z / atoms.length,
    }),
    { x: 0, y: 0, z: 0 },
  )
  return atoms.map((atom) => ({
    ...atom,
    position: {
      x: atom.position.x - center.x,
      y: atom.position.y - center.y,
      z: atom.position.z - center.z,
    },
  }))
}

export interface ParseSdfOptions {
  id: string
  name: string
  formula: string
}

export function parseSdfToMolecule(sdf: string, options: ParseSdfOptions): Molecule | null {
  const lines = sdf.replace(/\r\n/g, '\n').split('\n')
  const countsLineIndex = lines.findIndex((line) => /V2000|V3000/.test(line))
  if (countsLineIndex < 0) return null
  const countsLine = lines[countsLineIndex]
  if (countsLine.includes('V3000')) return null

  const atomCount = Number.parseInt(countsLine.slice(0, 3), 10)
  const bondCount = Number.parseInt(countsLine.slice(3, 6), 10)
  if (!Number.isFinite(atomCount) || !Number.isFinite(bondCount) || atomCount < 0 || bondCount < 0) {
    return null
  }

  const atomLines = lines.slice(countsLineIndex + 1, countsLineIndex + 1 + atomCount)
  const bondLines = lines.slice(countsLineIndex + 1 + atomCount, countsLineIndex + 1 + atomCount + bondCount)

  const atoms: Atom[] = []
  for (let i = 0; i < atomLines.length; i += 1) {
    const line = atomLines[i]
    if (!line) return null
    const x = Number.parseFloat(line.slice(0, 10))
    const y = Number.parseFloat(line.slice(10, 20))
    const z = Number.parseFloat(line.slice(20, 30))
    const element = parseElement(line.slice(31, 34))
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !element) {
      return null
    }
    atoms.push({
      id: `${options.id}-atom-${i + 1}`,
      element,
      position: { x, y, z },
    })
  }

  const bonds: Bond[] = []
  for (let i = 0; i < bondLines.length; i += 1) {
    const line = bondLines[i]
    if (!line) continue
    const a1 = Number.parseInt(line.slice(0, 3), 10)
    const a2 = Number.parseInt(line.slice(3, 6), 10)
    const orderRaw = Number.parseInt(line.slice(6, 9), 10)
    const order = toBondOrder(orderRaw)
    if (!Number.isFinite(a1) || !Number.isFinite(a2) || !order) continue
    const source = atoms[a1 - 1]
    const target = atoms[a2 - 1]
    if (!source || !target || source.id === target.id) continue
    bonds.push({
      id: `${options.id}-bond-${i + 1}`,
      sourceId: source.id,
      targetId: target.id,
      order,
    })
  }

  const centeredAtoms = centerPositions(atoms)
  return {
    id: options.id,
    name: options.name,
    formula: options.formula,
    molecularWeight: calculateMolecularWeight(centeredAtoms),
    atoms: centeredAtoms,
    bonds,
  }
}
