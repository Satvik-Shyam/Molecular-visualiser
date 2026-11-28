import { useMemo } from 'react'
import type { Molecule } from '../../chemistry/core/molecule'
import { useWhatIfStore } from '../../hooks/useAppStore'
import type { MolecularDipole } from '../../types/dipole'
import type { CameraOrientation } from '../../types/viewer'
import { getCameraFitData } from '../controls/cameraFraming'
import { SceneCanvas } from './SceneCanvas'

interface ComparisonViewportProps {
  title: string
  subtitle: string
  molecule: Molecule
  dipoleVisualization: {
    molecule: Molecule
    dipole: MolecularDipole
    showBondDipoles: boolean
    showPartialChargeLabels: boolean
    showResultantDipole: boolean
    vectorScale: number
  }
  fitKey: string
  fitRadius: number
  cameraSyncEnabled: boolean
  cameraSyncPose: CameraOrientation | null
  onCameraSyncPoseChange: (pose: CameraOrientation) => void
}

function ComparisonViewport({
  title,
  subtitle,
  molecule,
  dipoleVisualization,
  fitKey,
  fitRadius,
  cameraSyncEnabled,
  cameraSyncPose,
  onCameraSyncPoseChange,
}: ComparisonViewportProps) {
  return (
    <div className="lab-floating-panel pointer-events-auto relative min-h-0 overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute left-2 top-2 z-10 max-w-[calc(100%-1rem)] rounded-md border border-slate-700/80 bg-slate-900/85 px-2 py-1 backdrop-blur">
        <p className="text-[0.7rem] font-semibold text-slate-100">{title}</p>
        <p className="font-mono text-[0.6rem] leading-relaxed text-slate-400">
          {subtitle}
        </p>
      </div>
      <SceneCanvas
        molecule={molecule}
        cameraFitKey={fitKey}
        cameraFitMolecule={molecule}
        cameraFitRadius={fitRadius}
        cameraSyncEnabled={cameraSyncEnabled}
        cameraSyncPose={cameraSyncPose}
        onCameraSyncPoseChange={onCameraSyncPoseChange}
        dipoleVisualization={dipoleVisualization}
      />
    </div>
  )
}

export function WhatIfComparisonScene() {
  const selectedMoleculeId = useWhatIfStore((state) => state.selectedMoleculeId)
  const experimentMode = useWhatIfStore((state) => state.experimentMode)
  const activeSubstitution = useWhatIfStore((state) => state.activeSubstitution)
  const referenceMolecule = useWhatIfStore((state) => state.referenceMolecule)
  const modifiedMolecule = useWhatIfStore((state) => state.modifiedMolecule)
  const referenceDipole = useWhatIfStore((state) => state.referenceDipole)
  const modifiedDipole = useWhatIfStore((state) => state.modifiedDipole)
  const showBondDipoles = useWhatIfStore((state) => state.showBondDipoles)
  const showPartialChargeLabels = useWhatIfStore(
    (state) => state.showPartialChargeLabels,
  )
  const showResultantDipole = useWhatIfStore(
    (state) => state.showResultantDipole,
  )
  const vectorScale = useWhatIfStore((state) => state.vectorScale)
  const cameraSyncEnabled = useWhatIfStore(
    (state) => state.cameraSyncEnabled,
  )
  const cameraSyncPose = useWhatIfStore((state) => state.cameraSyncPose)
  const updateCameraSyncPose = useWhatIfStore(
    (state) => state.updateCameraSyncPose,
  )

  const referenceVisualization = useMemo(
    () => ({
      molecule: referenceMolecule,
      dipole: referenceDipole,
      showBondDipoles,
      showPartialChargeLabels,
      showResultantDipole,
      vectorScale,
    }),
    [
      referenceMolecule,
      referenceDipole,
      showBondDipoles,
      showPartialChargeLabels,
      showResultantDipole,
      vectorScale,
    ],
  )
  const modifiedVisualization = useMemo(
    () => ({
      molecule: modifiedMolecule,
      dipole: modifiedDipole,
      showBondDipoles,
      showPartialChargeLabels,
      showResultantDipole,
      vectorScale,
    }),
    [
      modifiedMolecule,
      modifiedDipole,
      showBondDipoles,
      showPartialChargeLabels,
      showResultantDipole,
      vectorScale,
    ],
  )

  const framingKey = [
    selectedMoleculeId,
    experimentMode,
    activeSubstitution?.definitionId ?? 'no-substitution',
  ].join(':')
  const sharedFitRadius = useMemo(() => {
    const referenceFit = getCameraFitData(
      referenceMolecule,
      referenceVisualization,
    )
    const modifiedFit = getCameraFitData(
      modifiedMolecule,
      modifiedVisualization,
    )

    return Math.max(referenceFit.radius, modifiedFit.radius) * 1.15
  }, [
    modifiedMolecule,
    modifiedVisualization,
    referenceMolecule,
    referenceVisualization,
  ])

  const modifiedFitKey = `modified:${framingKey}`
  const modifiedSubtitle = activeSubstitution
    ? `${modifiedMolecule.name} · ${modifiedMolecule.formula} · approximate educational model`
    : `${modifiedMolecule.name} · ${modifiedMolecule.formula}`

  return (
    <div className="pointer-events-none absolute inset-0 p-3 sm:p-4 lg:pl-[21rem] xl:pl-[22rem]">
      <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-2">
        <ComparisonViewport
          title="Original reference"
          subtitle={`${referenceMolecule.name} · ${referenceMolecule.formula}`}
          molecule={referenceMolecule}
          dipoleVisualization={referenceVisualization}
          fitKey={`reference:${selectedMoleculeId}`}
          fitRadius={sharedFitRadius}
          cameraSyncEnabled={cameraSyncEnabled}
          cameraSyncPose={cameraSyncPose}
          onCameraSyncPoseChange={updateCameraSyncPose}
        />
        <ComparisonViewport
          title={
            activeSubstitution ? 'Substituted structure' : 'Experimental structure'
          }
          subtitle={modifiedSubtitle}
          molecule={modifiedMolecule}
          dipoleVisualization={modifiedVisualization}
          fitKey={modifiedFitKey}
          fitRadius={sharedFitRadius}
          cameraSyncEnabled={cameraSyncEnabled}
          cameraSyncPose={cameraSyncPose}
          onCameraSyncPoseChange={updateCameraSyncPose}
        />
      </div>
    </div>
  )
}
