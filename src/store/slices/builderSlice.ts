import { create } from 'zustand'
import {
  addAtom,
  addBond,
  canCreateBond,
  createEmptyMolecule,
  deleteAtom,
  deleteBond,
  getPlacementPosition,
  moveAtom,
  updateBondOrder,
} from '../../chemistry/core/moleculeGraph'
import type {
  BondOrder,
  ElementSymbol,
  Molecule,
  Vec3,
} from '../../chemistry/core/molecule'
import { arrangeMolecule } from '../../chemistry/geometry/arrange'
import type { BuilderMode, EditableBondOrder } from '../../types/builder'

const HISTORY_LIMIT = 50

export interface BuilderState {
  molecule: Molecule
  selectedElement: ElementSymbol
  mode: BuilderMode
  bondOrder: EditableBondOrder
  selectedAtomId: string | null
  selectedBondId: string | null
  firstBondAtomId: string | null
  statusMessage: string
  nextAtomId: number
  nextBondId: number
  history: readonly Molecule[]
  future: readonly Molecule[]
  isDraggingAtom: boolean
  setMode: (mode: BuilderMode) => void
  setSelectedElement: (element: ElementSymbol) => void
  setBondOrder: (order: EditableBondOrder) => void
  addAtomAt: (position: Vec3) => void
  selectAtom: (atomId: string) => void
  selectBond: (bondId: string) => void
  clearSelection: () => void
  moveAtomById: (atomId: string, position: Vec3) => void
  beginAtomMove: () => void
  endAtomMove: () => void
  deleteSelected: () => void
  deleteAtomById: (atomId: string) => void
  deleteBondById: (bondId: string) => void
  setSelectedBondOrder: (order: BondOrder) => void
  arrange: () => void
  clearMolecule: () => void
  undo: () => void
  redo: () => void
  setStatusMessage: (message: string) => void
  resetBuilder: () => void
}

function getNextId(prefix: string, ids: readonly string[]): number {
  let highest = 0

  ids.forEach((id) => {
    if (!id.startsWith(`${prefix}-`)) {
      return
    }

    const value = Number(id.slice(prefix.length + 1))

    if (Number.isInteger(value) && value > 0) {
      highest = Math.max(highest, value)
    }
  })

  return highest + 1
}

function getNextAtomId(molecule: Molecule): number {
  return getNextId(
    'atom',
    molecule.atoms.map((atom) => atom.id),
  )
}

function getNextBondId(molecule: Molecule): number {
  return getNextId(
    'bond',
    molecule.bonds.map((bond) => bond.id),
  )
}

function withHistory(
  state: BuilderState,
  molecule: Molecule,
): Pick<
  BuilderState,
  'molecule' | 'history' | 'future' | 'nextAtomId' | 'nextBondId'
> {
  return {
    molecule,
    history: [...state.history, state.molecule].slice(-HISTORY_LIMIT),
    future: [],
    nextAtomId: getNextAtomId(molecule),
    nextBondId: getNextBondId(molecule),
  }
}

function positionsEqual(first: Vec3, second: Vec3): boolean {
  return (
    Math.abs(first.x - second.x) < 0.0001 &&
    Math.abs(first.y - second.y) < 0.0001 &&
    Math.abs(first.z - second.z) < 0.0001
  )
}

function getBondFailureMessage(reason: string | undefined): string {
  if (reason === 'self') {
    return 'An atom cannot be bonded to itself.'
  }

  if (reason === 'duplicate') {
    return 'Those atoms are already bonded.'
  }

  return 'Both atoms must exist before a bond can be created.'
}

export const useBuilderStore = create<BuilderState>((set) => ({
  molecule: createEmptyMolecule(),
  selectedElement: 'C',
  mode: 'select',
  bondOrder: 'single',
  selectedAtomId: null,
  selectedBondId: null,
  firstBondAtomId: null,
  statusMessage: 'Select a tool, then click the grid to add atoms.',
  nextAtomId: 1,
  nextBondId: 1,
  history: [],
  future: [],
  isDraggingAtom: false,

  setMode: (mode) =>
    set(() => ({
      mode,
      firstBondAtomId: null,
      selectedAtomId: null,
      selectedBondId: null,
      statusMessage:
        mode === 'select'
          ? 'Select an atom or bond to inspect and edit it.'
          : mode === 'add-atom'
            ? 'Click the placement plane to add the selected element.'
            : 'Click two atoms to create a bond.',
    })),

  setSelectedElement: (element) =>
    set(() => ({
      selectedElement: element,
      statusMessage: `${element} selected. Click the grid to add it.`,
    })),

  setBondOrder: (order) =>
    set(() => ({
      bondOrder: order,
      statusMessage: `${order[0].toUpperCase()}${order.slice(1)} bonds will be created.`,
    })),

  addAtomAt: (position) =>
    set((state) => {
      const atomId = `atom-${state.nextAtomId}`
      const atom = {
        id: atomId,
        element: state.selectedElement,
        position: getPlacementPosition(state.molecule, position),
      }

      return {
        ...withHistory(state, addAtom(state.molecule, atom)),
        selectedAtomId: atomId,
        selectedBondId: null,
        statusMessage: `Added ${state.selectedElement} atom ${atomId}.`,
      }
    }),

  selectAtom: (atomId) =>
    set((state) => {
      if (state.mode === 'add-atom') {
        return {}
      }

      if (state.mode === 'select') {
        return {
          selectedAtomId: atomId,
          selectedBondId: null,
          firstBondAtomId: null,
          statusMessage: `Selected atom ${atomId}.`,
        }
      }

      if (state.firstBondAtomId === null) {
        return {
          firstBondAtomId: atomId,
          selectedAtomId: atomId,
          selectedBondId: null,
          statusMessage: `First atom selected: ${atomId}. Choose a second atom.`,
        }
      }

      if (state.firstBondAtomId === atomId) {
        return {
          firstBondAtomId: null,
          statusMessage: 'An atom cannot be bonded to itself.',
        }
      }

      const check = canCreateBond(state.molecule, state.firstBondAtomId, atomId)

      if (!check.ok) {
        return {
          firstBondAtomId: null,
          statusMessage: getBondFailureMessage(check.reason),
        }
      }

      const bondId = `bond-${state.nextBondId}`

      return {
        ...withHistory(
          state,
          addBond(state.molecule, {
            id: bondId,
            sourceId: state.firstBondAtomId,
            targetId: atomId,
            order: state.bondOrder,
          }),
        ),
        firstBondAtomId: null,
        selectedAtomId: null,
        selectedBondId: bondId,
        statusMessage: `Created ${state.bondOrder} bond ${bondId}.`,
      }
    }),

  selectBond: (bondId) =>
    set((state) => {
      if (state.mode === 'add-atom') {
        return {}
      }

      return {
        selectedBondId: bondId,
        selectedAtomId: null,
        firstBondAtomId: null,
        statusMessage: `Selected bond ${bondId}.`,
      }
    }),

  clearSelection: () =>
    set(() => ({
      selectedAtomId: null,
      selectedBondId: null,
      firstBondAtomId: null,
      statusMessage: 'Selection cleared.',
    })),

  moveAtomById: (atomId, position) =>
    set((state) => {
      const currentAtom = state.molecule.atoms.find((atom) => atom.id === atomId)

      if (!currentAtom || positionsEqual(currentAtom.position, position)) {
        return {}
      }

      const historyPatch = state.isDraggingAtom
        ? {}
        : {
            history: [...state.history, state.molecule].slice(-HISTORY_LIMIT),
            future: [] as readonly Molecule[],
          }

      return {
        molecule: moveAtom(state.molecule, atomId, position),
        ...historyPatch,
      }
    }),

  beginAtomMove: () =>
    set((state) => ({
      history: [...state.history, state.molecule].slice(-HISTORY_LIMIT),
      future: [],
      isDraggingAtom: true,
    })),

  endAtomMove: () =>
    set(() => ({
      isDraggingAtom: false,
    })),

  deleteSelected: () =>
    set((state) => {
      if (state.selectedAtomId) {
        const atomId = state.selectedAtomId

        return {
          ...withHistory(state, deleteAtom(state.molecule, atomId)),
          selectedAtomId: null,
          selectedBondId: null,
          firstBondAtomId: null,
          statusMessage: `Deleted atom ${atomId} and its bonds.`,
        }
      }

      if (state.selectedBondId) {
        const bondId = state.selectedBondId

        return {
          ...withHistory(state, deleteBond(state.molecule, bondId)),
          selectedBondId: null,
          selectedAtomId: null,
          firstBondAtomId: null,
          statusMessage: `Deleted bond ${bondId}.`,
        }
      }

      return { statusMessage: 'Select an atom or bond to delete it.' }
    }),

  deleteAtomById: (atomId) =>
    set((state) => {
      if (!state.molecule.atoms.some((atom) => atom.id === atomId)) {
        return {}
      }

      return {
        ...withHistory(state, deleteAtom(state.molecule, atomId)),
        selectedAtomId: state.selectedAtomId === atomId ? null : state.selectedAtomId,
        selectedBondId: null,
        firstBondAtomId: null,
        statusMessage: `Deleted atom ${atomId} and its bonds.`,
      }
    }),

  deleteBondById: (bondId) =>
    set((state) => {
      if (!state.molecule.bonds.some((bond) => bond.id === bondId)) {
        return {}
      }

      return {
        ...withHistory(state, deleteBond(state.molecule, bondId)),
        selectedBondId: state.selectedBondId === bondId ? null : state.selectedBondId,
        selectedAtomId: null,
        firstBondAtomId: null,
        statusMessage: `Deleted bond ${bondId}.`,
      }
    }),

  setSelectedBondOrder: (order) =>
    set((state) => {
      if (!state.selectedBondId) {
        return { statusMessage: 'Select a bond before changing its order.' }
      }

      return {
        ...withHistory(
          state,
          updateBondOrder(state.molecule, state.selectedBondId, order),
        ),
        statusMessage: `Bond ${state.selectedBondId} changed to ${order}.`,
      }
    }),

  arrange: () =>
    set((state) => {
      if (state.molecule.atoms.length === 0) {
        return { statusMessage: 'Add atoms before arranging the molecule.' }
      }

      return {
        ...withHistory(state, arrangeMolecule(state.molecule)),
        statusMessage: 'Molecule arranged around a central atom.',
      }
    }),

  clearMolecule: () =>
    set((state) => ({
      ...withHistory(state, createEmptyMolecule()),
      nextAtomId: 1,
      nextBondId: 1,
      selectedAtomId: null,
      selectedBondId: null,
      firstBondAtomId: null,
      statusMessage: 'Molecule cleared.',
    })),

  undo: () =>
    set((state) => {
      if (state.history.length === 0) {
        return { statusMessage: 'Nothing to undo.' }
      }

      const previous = state.history[state.history.length - 1]

      if (!previous) {
        return {}
      }

      return {
        molecule: previous,
        history: state.history.slice(0, -1),
        future: [state.molecule, ...state.future].slice(0, HISTORY_LIMIT),
        nextAtomId: getNextAtomId(previous),
        nextBondId: getNextBondId(previous),
        selectedAtomId: null,
        selectedBondId: null,
        firstBondAtomId: null,
        statusMessage: 'Undid last change.',
      }
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) {
        return { statusMessage: 'Nothing to redo.' }
      }

      const next = state.future[0]

      if (!next) {
        return {}
      }

      return {
        molecule: next,
        history: [...state.history, state.molecule].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
        nextAtomId: getNextAtomId(next),
        nextBondId: getNextBondId(next),
        selectedAtomId: null,
        selectedBondId: null,
        firstBondAtomId: null,
        statusMessage: 'Redid last change.',
      }
    }),

  setStatusMessage: (message) =>
    set(() => ({
      statusMessage: message,
    })),

  resetBuilder: () =>
    set(() => ({
      molecule: createEmptyMolecule(),
      selectedElement: 'C',
      mode: 'select',
      bondOrder: 'single',
      selectedAtomId: null,
      selectedBondId: null,
      firstBondAtomId: null,
      statusMessage: 'Select a tool, then click the grid to add atoms.',
      nextAtomId: 1,
      nextBondId: 1,
      history: [],
      future: [],
      isDraggingAtom: false,
    })),
}))
