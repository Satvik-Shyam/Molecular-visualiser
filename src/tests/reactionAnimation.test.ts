import { describe, expect, it } from 'vitest'
import {
  getActiveStage,
  getReactionFitMolecule,
  getReactionFrame,
  interpolateAtomPosition,
} from '../chemistry/reactions/reactionAnimation'
import { getReactionById } from '../data/reactions/reactions'

const reaction = getReactionById('hydrogen-chlorine')!

describe('reaction animation engine', () => {
  it('is deterministic for a given progress', () => {
    expect(getReactionFrame(reaction, 0.42)).toEqual(
      getReactionFrame(reaction, 0.42),
    )
  })

  it('clamps progress and selects the active stage', () => {
    expect(getReactionFrame(reaction, -1).progress).toBe(0)
    expect(getReactionFrame(reaction, 2).progress).toBe(1)
    expect(getActiveStage(reaction, 0.35).phase).toBe('breaking')
    expect(getActiveStage(reaction, 0.6).phase).toBe('forming')
    expect(getActiveStage(reaction, 0.9).phase).toBe('products')
  })

  it('shows reactant bonds first and product bonds last', () => {
    const start = getReactionFrame(reaction, 0)
    const end = getReactionFrame(reaction, 1)

    expect(start.bondStates['hcl-h2-reaction-hydrogen-bond']).toBe('existing')
    expect(start.bondStates['hcl-cl2-reaction-chlorine-bond']).toBe('existing')
    expect(start.bondStates['hcl-product-a-hydrogen-chloride-bond-1']).toBeUndefined()

    expect(end.bondStates['hcl-h2-reaction-hydrogen-bond']).toBeUndefined()
    expect(end.bondStates['hcl-product-a-hydrogen-chloride-bond-1']).toBe('product')
    expect(end.bondStates['hcl-product-b-hydrogen-chloride-bond-1']).toBe('product')
  })

  it('fades breaking bonds and grows forming bonds', () => {
    const breaking = getReactionFrame(reaction, 0.39)
    const forming = getReactionFrame(reaction, 0.61)

    expect(breaking.bondStates['hcl-h2-reaction-hydrogen-bond']).toBe('breaking')
    expect(
      breaking.bondOpacity['hcl-h2-reaction-hydrogen-bond'],
    ).toBeGreaterThan(0)
    expect(
      breaking.bondOpacity['hcl-h2-reaction-hydrogen-bond'],
    ).toBeLessThan(1)
    expect(forming.bondStates['hcl-product-a-hydrogen-chloride-bond-1']).toBe(
      'forming',
    )
    expect(
      forming.bondOpacity['hcl-product-a-hydrogen-chloride-bond-1'],
    ).toBeGreaterThan(0)
  })

  it('preserves the same atom identities at every point', () => {
    const expectedIds = reaction.atoms.map((atom) => atom.id).sort()

    const progressPoints = [0, 0.25, 0.5, 0.75, 1]

    progressPoints.forEach((progress) => {
      const frame = getReactionFrame(reaction, progress)
      expect(frame.molecule.atoms.map((atom) => atom.id).sort()).toEqual(
        expectedIds,
      )
    })
  })

  it('uses atom keyframes for smooth interpolation', () => {
    const atom = reaction.atoms[0]
    const halfway = interpolateAtomPosition(atom.keyframes, 0.15)

    expect(halfway.x).not.toEqual(atom.keyframes[0].position.x)
    expect(halfway.x).not.toEqual(atom.keyframes[1].position.x)
    expect(interpolateAtomPosition(atom.keyframes, 0)).toEqual(
      atom.keyframes[0].position,
    )
    expect(interpolateAtomPosition(atom.keyframes, 1)).toEqual(
      atom.keyframes.at(-1)!.position,
    )
  })

  it('builds a static fit molecule from every keyframe position', () => {
    const fitMolecule = getReactionFitMolecule(reaction)

    expect(fitMolecule.atoms.length).toBe(
      reaction.atoms.reduce((total, atom) => total + atom.keyframes.length, 0),
    )
    expect(fitMolecule.bonds).toEqual([])
  })
})
