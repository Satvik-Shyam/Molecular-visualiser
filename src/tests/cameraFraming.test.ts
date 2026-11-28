import { describe, expect, it } from 'vitest'
import { calculateMolecularDipole } from '../chemistry/dipole/molecularDipole'
import { getLibraryMoleculeById } from '../data/molecules/molecularLibrary'
import { getCameraFitData } from '../three/controls/cameraFraming'

function getWater() {
  const molecule = getLibraryMoleculeById('water')

  if (!molecule) {
    throw new Error('Missing test molecule: water')
  }

  return molecule
}

describe('camera framing', () => {
  it('includes visible dipole arrows in the fit bounds', () => {
    const molecule = getWater()
    const atomsOnly = getCameraFitData(molecule)
    const withArrows = getCameraFitData(molecule, {
      molecule,
      dipole: calculateMolecularDipole(molecule),
      showBondDipoles: true,
      showPartialChargeLabels: false,
      showResultantDipole: true,
      vectorScale: 2.2,
    })

    expect(withArrows.points.length).toBeGreaterThan(atomsOnly.points.length)
    expect(withArrows.radius).toBeGreaterThanOrEqual(atomsOnly.radius)
  })

  it('honours a shared radius for comparable framing', () => {
    const molecule = getWater()
    const base = getCameraFitData(molecule)
    const shared = getCameraFitData(molecule, undefined, base.radius * 1.5)

    expect(shared.radius).toBeCloseTo(base.radius * 1.5, 9)
    expect(shared.centre).toEqual(base.centre)
  })
})
