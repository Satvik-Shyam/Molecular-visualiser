import type { ElementSymbol } from '../core/molecule'

export interface ElementInfo {
  symbol: ElementSymbol
  name: string
  atomicNumber: number
  atomicMass: number
  category: string
  description: string
  color: string
  ballAndStickRadius: number
  spaceFillingRadius: number
  validationNote?: string
}

export const ELEMENTS: Record<ElementSymbol, ElementInfo> = {
  H: {
    symbol: 'H',
    name: 'Hydrogen',
    atomicNumber: 1,
    atomicMass: 1.008,
    category: 'Nonmetal',
    description: 'Typically forms one single bond.',
    color: '#f8fafc',
    ballAndStickRadius: 0.24,
    spaceFillingRadius: 0.5,
  },
  B: {
    symbol: 'B',
    name: 'Boron',
    atomicNumber: 5,
    atomicMass: 10.81,
    category: 'Metalloid',
    description: 'Uses simplified three-bond valence checks here.',
    color: '#fb7185',
    ballAndStickRadius: 0.35,
    spaceFillingRadius: 0.75,
    validationNote: 'Boron valence checks are approximate and simplified.',
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    atomicNumber: 6,
    atomicMass: 12.011,
    category: 'Nonmetal',
    description: 'A tetravalent nonmetal that forms four bonds in common molecules.',
    color: '#475569',
    ballAndStickRadius: 0.34,
    spaceFillingRadius: 0.72,
  },
  N: {
    symbol: 'N',
    name: 'Nitrogen',
    atomicNumber: 7,
    atomicMass: 14.007,
    category: 'Nonmetal',
    description: 'Typically forms three bonds with one lone pair.',
    color: '#3b82f6',
    ballAndStickRadius: 0.33,
    spaceFillingRadius: 0.7,
  },
  O: {
    symbol: 'O',
    name: 'Oxygen',
    atomicNumber: 8,
    atomicMass: 15.999,
    category: 'Nonmetal',
    description: 'Typically forms two bonds.',
    color: '#ef4444',
    ballAndStickRadius: 0.32,
    spaceFillingRadius: 0.66,
  },
  F: {
    symbol: 'F',
    name: 'Fluorine',
    atomicNumber: 9,
    atomicMass: 18.998,
    category: 'Halogen',
    description: 'A halogen that typically forms one bond.',
    color: '#22c55e',
    ballAndStickRadius: 0.29,
    spaceFillingRadius: 0.6,
  },
  P: {
    symbol: 'P',
    name: 'Phosphorus',
    atomicNumber: 15,
    atomicMass: 30.974,
    category: 'Nonmetal',
    description: 'Uses simplified three-to-five bond valence checks here.',
    color: '#f97316',
    ballAndStickRadius: 0.38,
    spaceFillingRadius: 0.8,
    validationNote: 'Phosphorus valence checks are approximate and simplified.',
  },
  S: {
    symbol: 'S',
    name: 'Sulfur',
    atomicNumber: 16,
    atomicMass: 32.06,
    category: 'Nonmetal',
    description: 'Uses simplified two-to-six bond valence checks here.',
    color: '#eab308',
    ballAndStickRadius: 0.38,
    spaceFillingRadius: 0.8,
    validationNote: 'Sulfur valence checks are approximate and simplified.',
  },
  Cl: {
    symbol: 'Cl',
    name: 'Chlorine',
    atomicNumber: 17,
    atomicMass: 35.45,
    category: 'Halogen',
    description: 'A halogen that typically forms one bond.',
    color: '#4ade80',
    ballAndStickRadius: 0.36,
    spaceFillingRadius: 0.75,
  },
  Br: {
    symbol: 'Br',
    name: 'Bromine',
    atomicNumber: 35,
    atomicMass: 79.904,
    category: 'Halogen',
    description: 'A halogen that typically forms one bond.',
    color: '#b45309',
    ballAndStickRadius: 0.4,
    spaceFillingRadius: 0.82,
  },
  I: {
    symbol: 'I',
    name: 'Iodine',
    atomicNumber: 53,
    atomicMass: 126.904,
    category: 'Halogen',
    description: 'A halogen that typically forms one bond.',
    color: '#a855f7',
    ballAndStickRadius: 0.44,
    spaceFillingRadius: 0.9,
  },
}

export const ELEMENT_LIST: readonly ElementInfo[] = Object.values(ELEMENTS).sort(
  (first, second) => first.atomicNumber - second.atomicNumber,
)

export function getElementInfo(symbol: ElementSymbol): ElementInfo {
  return ELEMENTS[symbol]
}
