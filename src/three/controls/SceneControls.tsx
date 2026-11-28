import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { ComponentRef } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import type { Molecule, Vec3 } from '../../chemistry/core/molecule'
import type { CameraOrientation } from '../../types/viewer'
import type { DipoleVisualizationData } from '../scene/DipoleVisualization'
import {
  getCameraFitData,
  type CameraFitData,
} from './cameraFraming'

interface SceneControlsProps {
  resetToken: number
  fitKey?: string
  fitMolecule?: Molecule
  fitRadius?: number
  dipoleVisualization?: DipoleVisualizationData
  syncEnabled?: boolean
  syncPose?: CameraOrientation | null
  onSyncPoseChange?: (pose: CameraOrientation) => void
}

interface FramingAnimation {
  fromPosition: Vector3
  toPosition: Vector3
  fromTarget: Vector3
  toTarget: Vector3
  elapsed: number
  duration: number
}

const DEFAULT_DIRECTION: Vec3 = { x: 1, y: 0.75, z: 1.25 }
const ZERO_OFFSET: Vec3 = { x: 0, y: 0, z: 0 }
const FRAMING_PADDING = 1.18
const MINIMUM_DISTANCE = 2
const MAXIMUM_DISTANCE = 30
const FRAMING_DURATION = 0.42

function toVector3(vector: Vec3): Vector3 {
  return new Vector3(vector.x, vector.y, vector.z)
}

function toPlainVector(vector: Vector3): Vec3 {
  return { x: vector.x, y: vector.y, z: vector.z }
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

function smoothstep(value: number): number {
  return value * value * (3 - 2 * value)
}

function getFitDistance(camera: PerspectiveCamera, radius: number): number {
  const verticalHalfAngle = (camera.fov * Math.PI) / 360
  const horizontalHalfAngle = Math.atan(
    Math.tan(verticalHalfAngle) * Math.max(0.1, camera.aspect),
  )
  const limitingHalfAngle = Math.max(
    0.05,
    Math.min(verticalHalfAngle, horizontalHalfAngle),
  )

  return clamp(
    ((radius + 0.25) / Math.sin(limitingHalfAngle)) * FRAMING_PADDING,
    MINIMUM_DISTANCE,
    MAXIMUM_DISTANCE,
  )
}

export function SceneControls({
  resetToken,
  fitKey,
  fitMolecule,
  fitRadius,
  dipoleVisualization,
  syncEnabled = false,
  syncPose = null,
  onSyncPoseChange,
}: SceneControlsProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const applyingExternalUpdateRef = useRef(false)
  const framingAnimationRef = useRef<FramingAnimation | null>(null)
  const hasFramedRef = useRef(false)
  const baseDistanceRef = useRef(0)
  const getCamera = useThree((state) => state.get)
  const size = useThree((state) => state.size)

  const fitData = useMemo(
    () =>
      fitMolecule
        ? getCameraFitData(fitMolecule, dipoleVisualization, fitRadius)
        : null,
    [fitMolecule, dipoleVisualization, fitRadius],
  )
  const fitDataRef = useRef(fitData)
  const syncEnabledRef = useRef(syncEnabled)
  const syncPoseRef = useRef(syncPose)
  const lastFramingRef = useRef({
    fitKey: '',
    resetToken: -1,
    sizeKey: '',
    visibilityKey: '',
  })

  const visibilityKey = dipoleVisualization
    ? [
        dipoleVisualization.showBondDipoles,
        dipoleVisualization.showPartialChargeLabels,
        dipoleVisualization.showResultantDipole,
        dipoleVisualization.vectorScale,
      ].join(':')
    : 'none'

  useEffect(() => {
    fitDataRef.current = fitData
    syncEnabledRef.current = syncEnabled
    syncPoseRef.current = syncPose
  }, [fitData, syncEnabled, syncPose])

  const releaseExternalUpdate = useCallback(() => {
    requestAnimationFrame(() => {
      applyingExternalUpdateRef.current = false
    })
  }, [])

  const applyFraming = useCallback(
    (
      data: CameraFitData,
      direction: Vec3,
      targetOffset: Vec3,
      preserveZoom: boolean,
      immediate = false,
    ) => {
      const controls = controlsRef.current

      if (!controls) {
        return
      }

      const camera = getCamera().camera as PerspectiveCamera
      const baseDistance = getFitDistance(camera, data.radius)
      const target = toVector3(data.centre).add(toVector3(targetOffset))
      const zoomRatio =
        preserveZoom && baseDistanceRef.current > 0
          ? clamp(
              camera.position.distanceTo(controls.target) /
                baseDistanceRef.current,
              0.5,
              2.5,
            )
          : 1
      const viewingDirection = toVector3(direction)

      if (viewingDirection.lengthSq() === 0) {
        viewingDirection.set(
          DEFAULT_DIRECTION.x,
          DEFAULT_DIRECTION.y,
          DEFAULT_DIRECTION.z,
        )
      }

      viewingDirection.normalize()
      const toPosition = target
        .clone()
        .addScaledVector(viewingDirection, baseDistance * zoomRatio)

      camera.near = Math.max(0.01, baseDistance / 100)
      camera.far = Math.max(100, baseDistance * 12)
      camera.updateProjectionMatrix()
      baseDistanceRef.current = baseDistance

      if (immediate || !hasFramedRef.current) {
        framingAnimationRef.current = null
        camera.position.copy(toPosition)
        camera.lookAt(target)
        controls.target.copy(target)
        controls.update()
        hasFramedRef.current = true
        return
      }

      framingAnimationRef.current = {
        fromPosition: camera.position.clone(),
        toPosition,
        fromTarget: controls.target.clone(),
        toTarget: target,
        elapsed: 0,
        duration: FRAMING_DURATION,
      }
    },
    [getCamera],
  )

  useFrame((_, delta) => {
    const animation = framingAnimationRef.current
    const controls = controlsRef.current

    if (!animation || !controls) {
      return
    }

    animation.elapsed += Math.min(delta, 0.1)
    const progress = clamp(animation.elapsed / animation.duration, 0, 1)
    const eased = smoothstep(progress)
    const camera = getCamera().camera as PerspectiveCamera

    camera.position.lerpVectors(
      animation.fromPosition,
      animation.toPosition,
      eased,
    )
    controls.target.lerpVectors(
      animation.fromTarget,
      animation.toTarget,
      eased,
    )
    controls.update()

    if (progress >= 1) {
      framingAnimationRef.current = null
      releaseExternalUpdate()
    }
  })

  useEffect(() => {
    const controls = controlsRef.current
    const sizeKey = `${size.width}:${size.height}`
    const shouldReframe =
      lastFramingRef.current.fitKey !== fitKey ||
      lastFramingRef.current.resetToken !== resetToken ||
      lastFramingRef.current.sizeKey !== sizeKey ||
      lastFramingRef.current.visibilityKey !== visibilityKey

    lastFramingRef.current = {
      fitKey: fitKey ?? '',
      resetToken,
      sizeKey,
      visibilityKey,
    }

    if (!fitKey || !fitData) {
      if (resetToken > 0) {
        controls?.reset()
      }
      return
    }

    const camera = getCamera().camera as PerspectiveCamera
    const newBaseDistance = getFitDistance(camera, fitData.radius)

    if (!shouldReframe) {
      baseDistanceRef.current = newBaseDistance
      return
    }

    applyingExternalUpdateRef.current = true
    const wasFramed = hasFramedRef.current
    const pose = syncEnabledRef.current ? syncPoseRef.current : null
    applyFraming(
      fitData,
      pose?.direction ?? DEFAULT_DIRECTION,
      pose?.targetOffset ?? ZERO_OFFSET,
      false,
    )

    if (!wasFramed) {
      releaseExternalUpdate()
    }
  }, [
    applyFraming,
    fitData,
    fitKey,
    getCamera,
    releaseExternalUpdate,
    resetToken,
    size.height,
    size.width,
    visibilityKey,
  ])

  useEffect(() => {
    const data = fitDataRef.current

    if (!syncEnabled || !syncPose || !data || !fitKey) {
      return
    }

    applyingExternalUpdateRef.current = true
    applyFraming(data, syncPose.direction, syncPose.targetOffset, true, true)
    releaseExternalUpdate()
  }, [
    applyFraming,
    fitKey,
    releaseExternalUpdate,
    syncEnabled,
    syncPose,
  ])

  useEffect(() => {
    const controls = controlsRef.current

    if (!controls || !syncEnabled || !onSyncPoseChange) {
      return
    }

    const handleChange = () => {
      const data = fitDataRef.current

      if (applyingExternalUpdateRef.current || !data) {
        return
      }

      const camera = getCamera().camera as PerspectiveCamera
      const direction = camera.position.clone().sub(controls.target)

      if (direction.lengthSq() === 0) {
        direction.set(
          DEFAULT_DIRECTION.x,
          DEFAULT_DIRECTION.y,
          DEFAULT_DIRECTION.z,
        )
      }

      direction.normalize()
      const targetOffset = controls.target
        .clone()
        .sub(toVector3(data.centre))

      onSyncPoseChange({
        direction: toPlainVector(direction),
        targetOffset: toPlainVector(targetOffset),
      })
    }

    controls.addEventListener('change', handleChange)

    return () => {
      controls.removeEventListener('change', handleChange)
    }
  }, [getCamera, onSyncPoseChange, syncEnabled])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      minDistance={MINIMUM_DISTANCE}
      maxDistance={MAXIMUM_DISTANCE}
    />
  )
}
