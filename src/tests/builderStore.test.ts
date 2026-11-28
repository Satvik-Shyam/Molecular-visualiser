import { beforeEach, describe, expect, it } from 'vitest'
import { useBuilderStore } from '../store/slices/builderSlice'

describe('builder store', () => {
  beforeEach(() => {
    useBuilderStore.getState().resetBuilder()
  })

  it('adds atoms with stable ids and records history', () => {
    const store = useBuilderStore.getState()

    store.addAtomAt({ x: 0, y: 0, z: 0 })
    store.addAtomAt({ x: 2, y: 0, z: 0 })

    const next = useBuilderStore.getState()

    expect(next.molecule.atoms.map((atom) => atom.id)).toEqual(['atom-1', 'atom-2'])
    expect(next.nextAtomId).toBe(3)
    expect(next.history).toHaveLength(2)
  })

  it('prevents self-bonds and duplicate bonds', () => {
    const store = useBuilderStore.getState()
    store.addAtomAt({ x: 0, y: 0, z: 0 })
    store.addAtomAt({ x: 2, y: 0, z: 0 })
    store.setMode('bond')

    const firstId = useBuilderStore.getState().molecule.atoms[0]?.id
    const secondId = useBuilderStore.getState().molecule.atoms[1]?.id

    expect(firstId).toBeDefined()
    expect(secondId).toBeDefined()

    if (!firstId || !secondId) {
      return
    }

    useBuilderStore.getState().selectAtom(firstId)
    useBuilderStore.getState().selectAtom(firstId)
    expect(useBuilderStore.getState().molecule.bonds).toHaveLength(0)
    expect(useBuilderStore.getState().statusMessage).toContain('itself')

    useBuilderStore.getState().selectAtom(firstId)
    useBuilderStore.getState().selectAtom(secondId)
    expect(useBuilderStore.getState().molecule.bonds).toHaveLength(1)
    expect(useBuilderStore.getState().molecule.bonds[0]?.order).toBe('single')

    useBuilderStore.getState().selectAtom(firstId)
    useBuilderStore.getState().selectAtom(secondId)
    expect(useBuilderStore.getState().molecule.bonds).toHaveLength(1)
    expect(useBuilderStore.getState().statusMessage).toContain('already bonded')
  })

  it('undoes and redoes molecule changes', () => {
    const store = useBuilderStore.getState()
    store.addAtomAt({ x: 0, y: 0, z: 0 })
    store.addAtomAt({ x: 2, y: 0, z: 0 })

    useBuilderStore.getState().undo()
    expect(useBuilderStore.getState().molecule.atoms).toHaveLength(1)

    useBuilderStore.getState().redo()
    expect(useBuilderStore.getState().molecule.atoms).toHaveLength(2)
  })

  it('keeps ids unique after clear and undo', () => {
    const store = useBuilderStore.getState()
    store.addAtomAt({ x: 0, y: 0, z: 0 })
    store.addAtomAt({ x: 2, y: 0, z: 0 })
    store.setMode('bond')

    const firstId = useBuilderStore.getState().molecule.atoms[0]?.id
    const secondId = useBuilderStore.getState().molecule.atoms[1]?.id

    if (!firstId || !secondId) {
      return
    }

    useBuilderStore.getState().selectAtom(firstId)
    useBuilderStore.getState().selectAtom(secondId)
    useBuilderStore.getState().clearMolecule()
    useBuilderStore.getState().undo()
    useBuilderStore.getState().addAtomAt({ x: 4, y: 0, z: 0 })

    const ids = useBuilderStore.getState().molecule.atoms.map((atom) => atom.id)

    expect(ids).toEqual(['atom-1', 'atom-2', 'atom-3'])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('moves atoms by id', () => {
    const store = useBuilderStore.getState()
    store.addAtomAt({ x: 0, y: 0, z: 0 })

    useBuilderStore.getState().moveAtomById('atom-1', { x: 1.5, y: 2, z: -0.5 })

    expect(useBuilderStore.getState().molecule.atoms[0]?.position).toEqual({
      x: 1.5,
      y: 2,
      z: -0.5,
    })
  })
})
