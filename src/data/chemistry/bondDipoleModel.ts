import type { ElementSymbol } from '../../chemistry/core/molecule'

export interface BondDipoleModelEntry {
  id: string
  label: string
  elementPair: readonly [ElementSymbol, ElementSymbol]
  coefficient: number
  referenceLength: number
}

export const BOND_DIPOLE_MODEL_UNITS = 'relative model units'

export const BOND_DIPOLE_MODEL: Record<string, BondDipoleModelEntry> = {
  'C-H': {
    id: 'ch',
    label: 'C–H',
    elementPair: ['C', 'H'],
    coefficient: 0.14,
    referenceLength: 1.09,
  },
  'H-N': {
    id: 'nh',
    label: 'N–H',
    elementPair: ['H', 'N'],
    coefficient: 0.85,
    referenceLength: 1.012,
  },
  'H-O': {
    id: 'oh',
    label: 'O–H',
    elementPair: ['H', 'O'],
    coefficient: 1,
    referenceLength: 0.958,
  },
  'C-O': {
    id: 'co',
    label: 'C–O',
    elementPair: ['C', 'O'],
    coefficient: 1.35,
    referenceLength: 1.16,
  },
  'C-Cl': {
    id: 'ccl',
    label: 'C–Cl',
    elementPair: ['C', 'Cl'],
    coefficient: 0.35,
    referenceLength: 1.78,
  },
  'H-S': {
    id: 'sh',
    label: 'S–H',
    elementPair: ['H', 'S'],
    coefficient: 0.4,
    referenceLength: 1.34,
  },
  'H-P': {
    id: 'ph',
    label: 'P–H',
    elementPair: ['H', 'P'],
    coefficient: 0.08,
    referenceLength: 1.42,
  },
}

export function createBondPairKey(
  first: ElementSymbol,
  second: ElementSymbol,
): string {
  return [first, second].sort().join('-')
}

export function getBondDipoleModel(
  first: ElementSymbol,
  second: ElementSymbol,
): BondDipoleModelEntry {
  const key = createBondPairKey(first, second)
  const model = BOND_DIPOLE_MODEL[key]

  if (!model) {
    throw new Error(`No bond dipole model is defined for ${key}.`)
  }

  return model
}
