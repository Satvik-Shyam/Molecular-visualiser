import type { BondOrder, ElementSymbol, Molecule } from '../core/molecule'

const BOND_ORDER_VALUES: Record<BondOrder, number> = {
  single: 1,
  double: 2,
  triple: 3,
  aromatic: 1.5,
}

interface ValenceRule {
  min: number
  max: number
  expected?: number
  simplified?: boolean
  note?: string
}

export const VALENCE_RULES: Record<ElementSymbol, ValenceRule> = {
  H: { min: 1, max: 1, expected: 1 },
  B: {
    min: 3,
    max: 3,
    expected: 3,
    simplified: true,
    note: 'Boron valence checks are approximate and simplified.',
  },
  C: { min: 4, max: 4, expected: 4 },
  N: { min: 3, max: 3, expected: 3 },
  O: { min: 2, max: 2, expected: 2 },
  F: { min: 1, max: 1, expected: 1 },
  P: {
    min: 3,
    max: 5,
    simplified: true,
    note: 'Phosphorus valence checks are approximate and simplified.',
  },
  S: {
    min: 2,
    max: 6,
    simplified: true,
    note: 'Sulfur valence checks are approximate and simplified.',
  },
  Cl: { min: 1, max: 1, expected: 1 },
  Br: { min: 1, max: 1, expected: 1 },
  I: { min: 1, max: 1, expected: 1 },
}

export interface ValenceWarning {
  atomId: string
  element: ElementSymbol
  actual: number
  expectedLabel: string
  message: string
  simplified: boolean
  note?: string
}

export function getBondOrderValue(order: BondOrder): number {
  return BOND_ORDER_VALUES[order]
}

export function calculateBondOrderSum(molecule: Molecule, atomId: string): number {
  return molecule.bonds.reduce((total, bond) => {
    if (bond.sourceId !== atomId && bond.targetId !== atomId) {
      return total
    }

    return total + BOND_ORDER_VALUES[bond.order]
  }, 0)
}

function formatValence(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function getExpectedLabel(rule: ValenceRule): string {
  if (rule.expected !== undefined) {
    return formatValence(rule.expected)
  }

  return `${formatValence(rule.min)}–${formatValence(rule.max)}`
}

export function validateValence(molecule: Molecule): ValenceWarning[] {
  return molecule.atoms.flatMap((atom) => {
    const actual = calculateBondOrderSum(molecule, atom.id)

    if (actual === 0) {
      return []
    }

    const rule = VALENCE_RULES[atom.element]
    if (actual >= rule.min && actual <= rule.max) {
      return []
    }

    const expectedLabel = getExpectedLabel(rule)

    return [
      {
        atomId: atom.id,
        element: atom.element,
        actual,
        expectedLabel,
        message: `${atom.element} has bond-order sum ${formatValence(actual)} but typically needs ${expectedLabel}.`,
        simplified: Boolean(rule.simplified),
        note: rule.note,
      },
    ]
  })
}
