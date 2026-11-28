import { create } from 'zustand'
import { getLibraryMoleculeById } from '../../data/molecules/molecularLibrary'
import {
  applyWhatIfGeometry,
  clampWhatIfParameters,
  cloneLibraryMolecule,
  getReferenceParameters,
} from '../../chemistry/geometry/whatIfGeometry'
import {
  applyAtomSubstitution,
} from '../../chemistry/substitution/applyAtomSubstitution'
import { calculateMolecularDipole } from '../../chemistry/dipole/molecularDipole'
import { SUBSTITUTION_DEFINITIONS } from '../../data/chemistry/substitutions'
import type { LibraryMolecule } from '../../types/molecularLibrary'
import type { MolecularDipole } from '../../types/dipole'
import { VECTOR_SCALE_LIMITS } from '../../types/dipole'
import type { ActiveSubstitution, SubstitutionId } from '../../types/substitution'
import type { WhatIfParameters } from '../../types/whatIf'
import type { CameraOrientation } from '../../types/viewer'
import {
  DEFAULT_WHAT_IF_MOLECULE_ID,
  type WhatIfMoleculeId,
} from '../../types/whatIf'

const HISTORY_LIMIT = 50

export type WhatIfExperimentMode = 'geometry' | 'substitution'

interface SubstitutionSnapshot {
  experimentMode: WhatIfExperimentMode
  activeSubstitution: ActiveSubstitution | null
  modifiedMolecule: LibraryMolecule
  modifiedDipole: MolecularDipole
  angleDegrees: number
  bondLength: number
}

interface WhatIfState {
  selectedMoleculeId: WhatIfMoleculeId
  referenceMolecule: LibraryMolecule
  modifiedMolecule: LibraryMolecule
  referenceDipole: MolecularDipole
  modifiedDipole: MolecularDipole
  angleDegrees: number
  bondLength: number
  experimentMode: WhatIfExperimentMode
  activeSubstitution: ActiveSubstitution | null
  substitutionHistory: readonly SubstitutionSnapshot[]
  statusMessage: string
  showBondDipoles: boolean
  showPartialChargeLabels: boolean
  showResultantDipole: boolean
  vectorScale: number
  cameraSyncEnabled: boolean
  cameraSyncPose: CameraOrientation | null
  setMolecule: (moleculeId: WhatIfMoleculeId) => void
  setExperimentMode: (mode: WhatIfExperimentMode) => void
  setAngleDegrees: (angleDegrees: number) => void
  setBondLength: (bondLength: number) => void
  applySubstitution: (substitutionId: SubstitutionId) => void
  undoSubstitution: () => void
  resetExperiment: () => void
  restoreOriginal: () => void
  setShowBondDipoles: (showBondDipoles: boolean) => void
  setShowPartialChargeLabels: (showPartialChargeLabels: boolean) => void
  setShowResultantDipole: (showResultantDipole: boolean) => void
  setVectorScale: (vectorScale: number) => void
  setCameraSyncEnabled: (enabled: boolean) => void
  updateCameraSyncPose: (pose: CameraOrientation) => void
}

function createExperimentState(moleculeId: WhatIfMoleculeId) {
  const reference = getLibraryMoleculeById(moleculeId)

  if (!reference) {
    throw new Error(`Unsupported What-If molecule: ${moleculeId}`)
  }

  const referenceCopy = cloneLibraryMolecule(reference)
  const parameters = getReferenceParameters(referenceCopy)
  const modifiedCopy = cloneLibraryMolecule(referenceCopy)

  return {
    selectedMoleculeId: moleculeId,
    referenceMolecule: referenceCopy,
    modifiedMolecule: modifiedCopy,
    referenceDipole: calculateMolecularDipole(referenceCopy),
    modifiedDipole: calculateMolecularDipole(modifiedCopy),
    angleDegrees: parameters.angleDegrees,
    bondLength: parameters.bondLength,
    experimentMode: 'geometry' as WhatIfExperimentMode,
    activeSubstitution: null,
    substitutionHistory: [] as readonly SubstitutionSnapshot[],
    statusMessage: 'Reference structure restored.',
  }
}

function createModifiedState(
  state: WhatIfState,
  parameters: WhatIfParameters,
) {
  const clampedParameters = clampWhatIfParameters(
    state.selectedMoleculeId,
    parameters,
  )
  const modifiedMolecule = applyWhatIfGeometry(
    state.referenceMolecule,
    state.selectedMoleculeId,
    clampedParameters,
  )

  return {
    modifiedMolecule,
    modifiedDipole: calculateMolecularDipole(modifiedMolecule),
    angleDegrees: clampedParameters.angleDegrees,
    bondLength: clampedParameters.bondLength,
    experimentMode: 'geometry' as WhatIfExperimentMode,
    activeSubstitution: null,
    substitutionHistory: [] as readonly SubstitutionSnapshot[],
    statusMessage: 'Geometry recalculated from the immutable reference.',
  }
}

function createSnapshot(state: WhatIfState): SubstitutionSnapshot {
  return {
    experimentMode: state.experimentMode,
    activeSubstitution: state.activeSubstitution,
    modifiedMolecule: state.modifiedMolecule,
    modifiedDipole: state.modifiedDipole,
    angleDegrees: state.angleDegrees,
    bondLength: state.bondLength,
  }
}

function createResetState(state: WhatIfState) {
  const parameters = getReferenceParameters(state.referenceMolecule)
  const modifiedMolecule = cloneLibraryMolecule(state.referenceMolecule)

  return {
    modifiedMolecule,
    modifiedDipole: calculateMolecularDipole(modifiedMolecule),
    angleDegrees: parameters.angleDegrees,
    bondLength: parameters.bondLength,
    experimentMode: 'geometry' as WhatIfExperimentMode,
    activeSubstitution: null,
    substitutionHistory: [] as readonly SubstitutionSnapshot[],
    statusMessage: 'Original structure restored.',
  }
}

function orientationsEqual(
  first: CameraOrientation | null,
  second: CameraOrientation | null,
): boolean {
  if (first === null || second === null) {
    return first === second
  }

  const componentsEqual = (a: number, b: number) => Math.abs(a - b) < 1e-5

  return (
    componentsEqual(first.direction.x, second.direction.x) &&
    componentsEqual(first.direction.y, second.direction.y) &&
    componentsEqual(first.direction.z, second.direction.z) &&
    componentsEqual(first.targetOffset.x, second.targetOffset.x) &&
    componentsEqual(first.targetOffset.y, second.targetOffset.y) &&
    componentsEqual(first.targetOffset.z, second.targetOffset.z)
  )
}

const initialState = createExperimentState(DEFAULT_WHAT_IF_MOLECULE_ID)

export const useWhatIfStore = create<WhatIfState>((set) => ({
  ...initialState,
  showBondDipoles: true,
  showPartialChargeLabels: false,
  showResultantDipole: true,
  vectorScale: 1,
  cameraSyncEnabled: false,
  cameraSyncPose: null,
  setMolecule: (moleculeId) =>
    set((state) => ({
      ...createExperimentState(moleculeId),
      showBondDipoles: state.showBondDipoles,
      showPartialChargeLabels: state.showPartialChargeLabels,
      showResultantDipole: state.showResultantDipole,
      vectorScale: state.vectorScale,
      cameraSyncEnabled: state.cameraSyncEnabled,
      cameraSyncPose: null,
    })),
  setExperimentMode: (mode) =>
    set((state) => ({
      ...createResetState(state),
      experimentMode: mode,
      cameraSyncPose: null,
      statusMessage:
        mode === 'substitution'
          ? 'Atom substitution mode selected. Reference structure restored.'
          : 'Geometry mode selected. Reference structure restored.',
    })),
  setAngleDegrees: (angleDegrees) =>
    set((state) =>
      createModifiedState(state, {
        angleDegrees,
        bondLength: state.bondLength,
      }),
    ),
  setBondLength: (bondLength) =>
    set((state) =>
      createModifiedState(state, {
        angleDegrees: state.angleDegrees,
        bondLength,
      }),
    ),
  applySubstitution: (substitutionId) =>
    set((state) => {
      const result = applyAtomSubstitution(
        state.referenceMolecule,
        substitutionId,
      )
      const definition = SUBSTITUTION_DEFINITIONS[substitutionId]

      return {
        experimentMode: 'substitution' as WhatIfExperimentMode,
        activeSubstitution: result.activeSubstitution,
        modifiedMolecule: result.molecule,
        modifiedDipole: result.dipole,
        angleDegrees: definition.bondAngleDegrees,
        bondLength: definition.bondLength,
        cameraSyncPose: null,
        substitutionHistory: [
          ...state.substitutionHistory,
          createSnapshot(state),
        ].slice(-HISTORY_LIMIT),
        statusMessage: `${definition.label} applied as a structural substitution.`,
      }
    }),
  undoSubstitution: () =>
    set((state) => {
      const previous = state.substitutionHistory[state.substitutionHistory.length - 1]

      if (!previous) {
        return { statusMessage: 'Nothing to undo.' }
      }

      return {
        ...previous,
        cameraSyncPose: null,
        substitutionHistory: state.substitutionHistory.slice(0, -1),
        statusMessage: 'Substitution undone.',
      }
    }),
  resetExperiment: () =>
    set((state) => ({
      ...createResetState(state),
      cameraSyncPose: null,
    })),
  restoreOriginal: () =>
    set((state) => ({
      ...createResetState(state),
      cameraSyncPose: null,
      statusMessage: 'Original molecule restored.',
    })),
  setShowBondDipoles: (showBondDipoles) => set({ showBondDipoles }),
  setShowPartialChargeLabels: (showPartialChargeLabels) =>
    set({ showPartialChargeLabels }),
  setShowResultantDipole: (showResultantDipole) =>
    set({ showResultantDipole }),
  setVectorScale: (vectorScale) =>
    set({
      vectorScale: Math.min(
        VECTOR_SCALE_LIMITS.max,
        Math.max(VECTOR_SCALE_LIMITS.min, vectorScale),
      ),
    }),
  setCameraSyncEnabled: (enabled) =>
    set({
      cameraSyncEnabled: enabled,
      cameraSyncPose: null,
    }),
  updateCameraSyncPose: (pose) =>
    set((state) => {
      if (!state.cameraSyncEnabled) {
        return {}
      }

      if (orientationsEqual(state.cameraSyncPose, pose)) {
        return {}
      }

      return { cameraSyncPose: pose }
    }),
}))
