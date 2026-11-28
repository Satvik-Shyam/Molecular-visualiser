import type { ElementSymbol } from '../../chemistry/core/molecule'

export const ELECTRONEGATIVITY_SCALE = 'Pauling scale, rounded common values'

export const ELECTRONEGATIVITY: Record<ElementSymbol, number> = {
  H: 2.2,
  B: 2.04,
  C: 2.55,
  N: 3.04,
  O: 3.44,
  F: 3.98,
  P: 2.19,
  S: 2.58,
  Cl: 3.16,
  Br: 2.96,
  I: 2.66,
}

export function getElectronegativity(element: ElementSymbol): number {
  return ELECTRONEGATIVITY[element]
}
