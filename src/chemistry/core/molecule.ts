export type ElementSymbol =
  | 'H'
  | 'B'
  | 'C'
  | 'N'
  | 'O'
  | 'F'
  | 'P'
  | 'S'
  | 'Cl'
  | 'Br'
  | 'I'

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Atom {
  id: string
  element: ElementSymbol
  position: Vec3
}

export type BondOrder = 'single' | 'double' | 'triple' | 'aromatic'

export interface Bond {
  id: string
  sourceId: string
  targetId: string
  order: BondOrder
}

export interface Molecule {
  id: string
  name: string
  formula: string
  molecularWeight: number
  atoms: readonly Atom[]
  bonds: readonly Bond[]
}
